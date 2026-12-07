import { describe, it, expect, vi } from 'vitest';
import {
  failureBackoffMinutes,
  isCriticalTask,
  runDuePluginTasks,
} from './scheduler.mjs';

function makeMockCore(plugin, initialRecord = {}) {
  let record = { task_runs: {}, task_incidents: {}, task_outcomes: {}, ...initialRecord };
  const calls = [];
  return {
    calls,
    core: {
      discoverPlugins: () => [plugin],
      vaultForPluginsDir: () => '/tmp/fake-vault',
      readPluginRecord: () => record,
      ensurePluginRecord: async () => record,
      patchPluginRecord: async (_p, patch) => { record = { ...record, ...patch }; },
      pluginExecutionEnabled: () => true,
      runPluginCommand: async (p, opts) => {
        calls.push({ id: p.id, ...opts });
        return { ok: true, exitCode: 0, output: '{"ok":true}', durationMs: 5, timedOut: false };
      },
      appendVfsEvent: async () => {},
      logger: { info: vi.fn(), warn: vi.fn() },
      getMeshSelf: () => ({ hostname: 'macmini.mesh.ultrachat.app', ip: '100.64.0.2' }),
      meshNodeKey: (v) => String(v).toLowerCase(),
    },
  };
}

describe('scheduler automatic governance', () => {
  it('computes capped exponential failure backoff after 2+ failures', () => {
    expect(failureBackoffMinutes(0)).toBe(0);
    expect(failureBackoffMinutes(1)).toBe(0);
    expect(failureBackoffMinutes(2)).toBe(5);
    expect(failureBackoffMinutes(3)).toBe(10);
    expect(failureBackoffMinutes(4)).toBe(20);
    expect(failureBackoffMinutes(5)).toBe(40);
    expect(failureBackoffMinutes(6)).toBe(60);
    expect(failureBackoffMinutes(20)).toBe(60);
  });

  it('distinguishes critical tasks from non-critical polling tasks', () => {
    expect(isCriticalTask('auth', 'secret codex-login sync')).toBe(true);
    expect(isCriticalTask('system-monitor', 'cleanup --auto --json')).toBe(true);
    expect(isCriticalTask('meta-harness', 'usage-drain')).toBe(true);
    expect(isCriticalTask('code-quality', 'fleet-watch --notify --json')).toBe(false);
    expect(isCriticalTask('hermes', 'status')).toBe(false);
  });

  it('defers non-critical tasks within 15m under high host load while keeping critical tasks running', async () => {
    const nonCritical = {
      id: 'code-quality', valid: true, pluginsDir: '/tmp/p',
      manifest: { tasks: [{ command: 'fleet-watch --notify --json', schedule: '* * * * *', intent: 'watch' }] },
    };
    const critical = {
      id: 'meta-harness', valid: true, pluginsDir: '/tmp/p',
      manifest: { tasks: [{ command: 'usage-drain', schedule: '* * * * *', intent: 'drain' }] },
    };
    const nc = makeMockCore(nonCritical, { task_runs: { 'fleet-watch --notify --json': '2026-12-07T10:00' } });
    const cr = makeMockCore(critical, { task_runs: { 'usage-drain': '2026-12-07T10:00' } });
    const now = new Date(2026, 11, 7, 10, 5); // 5 minutes later

    const ncRes = await runDuePluginTasks({ core: nc.core, now, loadPerCore: 2.2 });
    const crRes = await runDuePluginTasks({ core: cr.core, now, loadPerCore: 2.2 });

    expect(ncRes).toEqual([]);
    expect(nc.calls).toHaveLength(0);
    expect(crRes).toHaveLength(1);
    expect(cr.calls).toHaveLength(1);
  });

  it('backs off tasks that failed 2+ consecutive times until their backoff window elapses', async () => {
    const plugin = {
      id: 'hermes', valid: true, pluginsDir: '/tmp/p',
      manifest: { tasks: [{ command: 'status', schedule: '* * * * *', intent: 'health' }] },
    };
    const failedAt = new Date(2026, 11, 7, 10, 0).toISOString();
    const { core, calls } = makeMockCore(plugin, {
      task_runs: { status: '2026-12-07T10:00' },
      task_incidents: { status: { firstSlot: '2026-12-07T09:59', failures: 3, alerted: true, lastFailedAt: failedAt } },
    });

    // 3 failures -> 10 min backoff: 5 min later must skip, 11 min later must run.
    const skipped = await runDuePluginTasks({ core, now: new Date(2026, 11, 7, 10, 5) });
    expect(skipped).toEqual([]);
    expect(calls).toHaveLength(0);

    const retried = await runDuePluginTasks({ core, now: new Date(2026, 11, 7, 10, 11) });
    expect(retried).toHaveLength(1);
    expect(calls).toHaveLength(1);
  });
});
