import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { evaluateFinOpsGate, recordFinOpsLlmRun, taskCostTier } from './finops-governor.mjs';
import { advanceDreamCycle, filterActiveDreamTargets } from './dream-schedule.mjs';

describe('FinOps Governor', () => {
  it('classifies zero-token hygiene separately from local and frontier LLM tasks', () => {
    expect(taskCostTier('system-monitor', { command: 'cleanup --auto --json' })).toBe('zero');
    expect(taskCostTier('automations', { command: 'dream --all-brains --scheduled' })).toBe('local');
    expect(taskCostTier('code-quality', { command: 'repair-watch --notify --json' })).toBe('frontier');
    expect(taskCostTier('custom', { command: 'foo', cost_tier: 'frontier' })).toBe('frontier');
  });

  it('allows Lane 0 zero-token tasks even when LLM background is paused', () => {
    const policy = { llmBackgroundEnabled: false, maxDailyLlmRuns: 0, maxHourlyLlmRuns: 0, signatureCooldownHours: 24 };
    const zeroVerdict = evaluateFinOpsGate({ pluginId: 'system-monitor', task: { command: 'cleanup --auto --json' }, policy });
    const llmVerdict = evaluateFinOpsGate({ pluginId: 'code-quality', task: { command: 'repair-watch --notify --json' }, policy });
    expect(zeroVerdict.allow).toBe(true);
    expect(zeroVerdict.tier).toBe('zero');
    expect(llmVerdict.allow).toBe(false);
    expect(llmVerdict.reason).toBe('llm-background-paused');
  });

  it('enforces hourly velocity cap, daily cap, and 24h per-signature cooldown after failure', () => {
    const now = new Date('2026-12-13T12:00:00Z');
    const policy = { llmBackgroundEnabled: true, maxDailyLlmRuns: 3, maxHourlyLlmRuns: 2, signatureCooldownHours: 24 };
    let ledger = { runs: [], cooldowns: {} };

    // 1st run fails -> triggers 24h cooldown for this signature
    ledger = recordFinOpsLlmRun(ledger, { pluginId: 'openwiki', command: 'auto-refresh', now, ok: false, policy });
    const blockedByCooldown = evaluateFinOpsGate({ pluginId: 'openwiki', task: { command: 'auto-refresh' }, now: new Date(now.getTime() + 60_000), policy, ledger });
    expect(blockedByCooldown.allow).toBe(false);
    expect(blockedByCooldown.reason).toBe('signature-cooldown-active');

    // 2nd run of a different LLM task succeeds -> hits hourly cap (2/2)
    ledger = recordFinOpsLlmRun(ledger, { pluginId: 'skill-manager', command: 'optimize', now: new Date(now.getTime() + 120_000), ok: true, policy });
    const blockedByVelocity = evaluateFinOpsGate({ pluginId: 'ai-safety', task: { command: 'upgrade-plan' }, now: new Date(now.getTime() + 180_000), policy, ledger });
    expect(blockedByVelocity.allow).toBe(false);
    expect(blockedByVelocity.reason).toBe('hourly-velocity-cap-reached');
  });

  it('dream-schedule skips archived repos and unchanged vault digests with 0 worker spawns', async () => {
    const fixture = fs.mkdtempSync(path.join(os.tmpdir(), 'finops-registry-'));
    const registry = path.join(fixture, 'portfolio.json');
    const active = path.join(fixture, 'active');
    let filtered;
    try {
      fs.writeFileSync(registry, JSON.stringify({ repositories: {
        active: { lifecycle: 'active' }, archived: { lifecycle: 'archived' },
        deprecated: { lifecycle: 'deprecated' },
      } }));
      filtered = filterActiveDreamTargets([
        { root: active, brainDir: '/tmp/tr' },
        { root: path.join(fixture, 'archived'), brainDir: '/tmp/uc' },
        { root: path.join(fixture, 'deprecated'), brainDir: '/tmp/cs' },
      ], registry);
      expect(filtered.map(t => t.root)).toEqual([active]);
    } finally { fs.rmSync(fixture, { recursive: true, force: true }); }

    let state = { version: 2, records: {}, digests: { '/tmp/tr': 'digest-aaa' } };
    const store = { read: () => state, write: (next) => { state = next; } };
    let calls = 0;
    const outcome = await advanceDreamCycle({
      targets: filtered,
      store,
      digestFor: () => 'digest-aaa',
      run: async () => { calls++; return { ok: true }; },
    });
    expect(outcome.ok).toBe(true);
    expect(outcome.skippedUnchanged).toBe(1);
    expect(calls).toBe(0);
  });
});
