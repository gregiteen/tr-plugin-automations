import { describe, it, expect, beforeAll, beforeEach, afterEach } from 'vitest';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  parseCron, cronMatches, latestDueSlot, minuteSlot, runDuePluginTasks, taskRunsOnNode,
  splitTaskCommand, taskTimeoutMs, outputTail, describeRun, loadCore, resumeScheduler,
  isMissedSlot, missedSlotPolicy,
} from './scheduler.mjs';

// The Total Recall package the owner suite runs against (its pinned dev dependency).
const PACKAGE_ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), 'node_modules', 'total-recall-brain');

describe('cron parsing', () => {
  it('matches steps, ranges and lists', () => {
    const c = parseCron('*/15 9-17 * * 1-5');
    expect(cronMatches(c, new Date(2026, 8, 22, 9, 30))).toBe(true); // Tuesday
    expect(cronMatches(c, new Date(2026, 8, 22, 9, 31))).toBe(false);
    expect(cronMatches(c, new Date(2026, 8, 20, 9, 30))).toBe(false); // Sunday
  });

  it('treats day-of-week 7 as Sunday', () => {
    expect(cronMatches(parseCron('0 0 * * 7'), new Date(2026, 8, 20, 0, 0))).toBe(true);
  });

  it('ORs day-of-month and day-of-week when both are restricted', () => {
    const c = parseCron('0 0 1 * 1');
    expect(cronMatches(c, new Date(2026, 8, 1, 0, 0))).toBe(true);
    expect(cronMatches(c, new Date(2026, 8, 21, 0, 0))).toBe(true);
    expect(cronMatches(c, new Date(2026, 8, 22, 0, 0))).toBe(false);
  });

  it.each(['* * * *', '60 * * * *', '* 24 * * *', '*/0 * * * *', '5-1 * * * *'])('rejects %s', (expr) => {
    expect(() => parseCron(expr)).toThrow();
  });
});

describe('slots, commands and timeouts', () => {
  const hourly = parseCron('0 * * * *');

  it('returns the most recent missed slot once', () => {
    const now = new Date(2026, 8, 22, 14, 20);
    expect(latestDueSlot(hourly, '2026-09-22T12:00', now)).toBe('2026-09-22T14:00');
    expect(latestDueSlot(hourly, '2026-09-22T14:00', now)).toBeNull();
  });

  it('formats local minute slots', () => {
    expect(minuteSlot(new Date(2026, 0, 2, 3, 4))).toBe('2026-01-02T03:04');
  });

  it('splits a task command into subcommand and arguments', () => {
    expect(splitTaskCommand('cleanup --auto --json')).toEqual({ subcommand: 'cleanup', args: ['--auto', '--json'] });
    expect(splitTaskCommand('  server update  --if-provisioned ')).toEqual({ subcommand: 'server', args: ['update', '--if-provisioned'] });
    expect(splitTaskCommand('sample')).toEqual({ subcommand: 'sample', args: [] });
  });

  it('uses the task timeout, then the declared subcommand timeout, then 60 s', () => {
    const manifest = { cli: { subcommands: [{ name: 'cleanup', timeout_ms: 600000 }, { name: 'fleet', timeoutMs: 45000 }, { name: 'sample' }] } };
    expect(taskTimeoutMs({ command: 'cleanup --auto', timeout_ms: 1000 }, manifest)).toBe(1000);
    expect(taskTimeoutMs({ command: 'cleanup --auto --json' }, manifest)).toBe(600000);
    expect(taskTimeoutMs({ command: 'fleet' }, manifest)).toBe(45000);
    expect(taskTimeoutMs({ command: 'sample' }, manifest)).toBe(60000);
  });

  it('keeps the useful end of failed output and says why a run failed', () => {
    expect(outputTail('a\n\nb\nc\nUnknown subcommand x\n')).toBe('b | c | Unknown subcommand x');
    expect(describeRun({ plugin: 'p', command: 'c --x', slot: 's', ok: false, exitCode: 1, tail: 'boom', alert: { sent: true } }))
      .toBe('p:c --x slot s failed (exit 1): boom; operator alerted');
    expect(describeRun({ plugin: 'p', command: 'c', slot: 's', ok: false, timedOut: true, tail: '' }))
      .toBe('p:c slot s failed (timed out): no output');
  });
});

describe('runDuePluginTasks', () => {
  let root;
  let prevAgentDir;
  let realCore;
  let calls;
  let alerts;
  let nextResult;

  beforeAll(async () => {
    realCore = await loadCore(PACKAGE_ROOT);
    ({ writeFixturePlugin } = await import(path.join(PACKAGE_ROOT, 'src/core/testing/plugin-fixture.mjs')));
  });

  const pluginDir = () => path.join(root, 'home-agent', 'skills', 'total-recall', 'plugins', 'ticker');
  const recordPath = () => path.join(root, 'home-agent', 'skills', 'total-recall', 'memory-vault', 'system', 'plugins', 'ticker.md');
  let writeFixturePlugin;
  const writeManifest = (tasks) => writeFixturePlugin(pluginDir(), {
    id: 'ticker', name: 'Ticker', version: '1.0.0', description: 'Scheduled task fixture',
    cli: { command: 'ticker', handler: './cli.mjs', subcommands: [{ name: 'tick', effect: 'read', output: 'text', args: [], timeout_ms: 120000 }] },
    tasks,
  }, { fs, path });
  const core = () => ({
    ...realCore,
    // Use the real registry and state implementation, but schedule only the
    // synthetic ticker. Published Core can also expose default plugin tasks.
    discoverPlugins: (...args) => realCore.discoverPlugins(...args).filter(plugin => plugin.id === 'ticker'),
    runPluginCommand: async (plugin, opts) => { calls.push({ id: plugin.id, ...opts }); return Array.isArray(nextResult) ? nextResult.shift() : nextResult; },
    getMeshSelf: () => null,
  });
  const run = (now, extra = {}) => runDuePluginTasks({
    core: core(), projectRoot: root, now, selfNode: null,
    alert: async (info) => { alerts.push(info); return { sent: true, error: null }; }, ...extra,
  });

  beforeEach(() => {
    root = fs.mkdtempSync(path.join(os.tmpdir(), 'ua-tasks-'));
    prevAgentDir = process.env._TR_TEST_AGENT_DIR;
    process.env._TR_TEST_AGENT_DIR = path.join(root, 'home-agent');
    fs.mkdirSync(pluginDir(), { recursive: true });
    fs.writeFileSync(path.join(pluginDir(), 'cli.mjs'), 'export async function run() {}');
    writeManifest([{ intent: 'Tick', schedule: '*/10 * * * *', command: 'tick --deep --json' }]);
    calls = []; alerts = [];
    nextResult = { ok: true, exitCode: 0, output: '', durationMs: 1 };
  });

  afterEach(() => {
    if (prevAgentDir === undefined) delete process.env._TR_TEST_AGENT_DIR;
    else process.env._TR_TEST_AGENT_DIR = prevAgentDir;
    fs.rmSync(root, { recursive: true, force: true });
  });

  it('waits for the first slot, then runs each due slot once with split arguments and the declared timeout', async () => {
    expect(await run(new Date(2026, 8, 22, 12, 5))).toEqual([]);
    const second = await run(new Date(2026, 8, 22, 12, 12));
    expect(second).toEqual([{ plugin: 'ticker', command: 'tick --deep --json', slot: '2026-09-22T12:10', ok: true, exitCode: 0, timedOut: false, tail: '' }]);
    expect(await run(new Date(2026, 8, 22, 12, 13))).toEqual([]);
    expect(calls).toHaveLength(1);
    expect(calls[0]).toMatchObject({ id: 'ticker', subcommand: 'tick', args: ['--deep', '--json'], cwd: root, timeoutMs: 120000 });
    const plugin = realCore.discoverPlugins(root).find((p) => p.id === 'ticker');
    expect(fs.existsSync(recordPath())).toBe(true);
    expect(realCore.readPluginRecord(plugin).task_runs).toEqual({ 'tick --deep --json': '2026-09-22T12:10' });
  });

  it('skips a historical missed slot by default and records the skip instead of replaying it', async () => {
    writeManifest([{ intent: 'Daily tick', schedule: '0 12 * * *', command: 'tick --deep --json' }]);
    const marker = 'tick --deep --json';
    const plugin = () => realCore.discoverPlugins(root).find((p) => p.id === 'ticker');
    await realCore.patchPluginRecord(plugin(), { task_runs: { [marker]: '2026-09-21T12:00' } });
    const [skipped] = await run(new Date(2026, 8, 22, 14, 20));
    expect(skipped).toEqual({ plugin: 'ticker', command: marker, slot: '2026-09-22T12:00', ok: true, skipped: true, skipReason: 'missed-slot' });
    expect(calls).toHaveLength(0);
    expect(realCore.readPluginRecord(plugin()).task_runs).toEqual({ [marker]: '2026-09-22T12:00' });
    expect(await run(new Date(2026, 8, 22, 14, 21))).toEqual([]);
    const { listVfsEvents } = await import(path.join(PACKAGE_ROOT, 'src/core/ssss-operation-service.mjs'));
    const events = await listVfsEvents({ vaultRoot: path.join(root, 'home-agent', 'skills', 'total-recall', 'memory-vault') });
    expect(events.map(event => event.payload)).toContainEqual(expect.objectContaining({
      kind: 'plugin.task_run', plugin_id: 'ticker', command: marker, slot: '2026-09-22T12:00', outcome: 'skipped', skip_reason: 'missed-slot',
    }));
  });

  it('runs the latest missed slot once when the operator opts in to latest catch-up', async () => {
    writeManifest([{ intent: 'Daily tick', schedule: '0 12 * * *', command: 'tick --deep --json' }]);
    const marker = 'tick --deep --json';
    const plugin = () => realCore.discoverPlugins(root).find((p) => p.id === 'ticker');
    await realCore.patchPluginRecord(plugin(), { task_runs: { [marker]: '2026-09-21T12:00' } });
    const [ran] = await run(new Date(2026, 8, 22, 14, 20), { missedSlots: 'latest' });
    expect(ran).toMatchObject({ plugin: 'ticker', command: marker, slot: '2026-09-22T12:00', ok: true });
    expect(calls).toHaveLength(1);
    expect(await run(new Date(2026, 8, 22, 14, 21), { missedSlots: 'latest' })).toEqual([]);
  });

  it('previews and applies the operator-approved resume without running anything', async () => {
    writeManifest([{ intent: 'Daily tick', schedule: '0 12 * * *', command: 'tick --deep --json' }]);
    const marker = 'tick --deep --json';
    const plugin = () => realCore.discoverPlugins(root).find((p) => p.id === 'ticker');
    await realCore.patchPluginRecord(plugin(), {
      task_runs: { [marker]: '2026-09-21T12:00' },
      task_incidents: { [marker]: { firstSlot: '2026-09-21T12:00', failures: 3, alerted: true, lastFailedAt: new Date(2026, 8, 22, 13, 0).toISOString() } },
    });
    const preview = await resumeScheduler({ core: core(), projectRoot: root, now: new Date(2026, 8, 22, 14, 20) });
    expect(preview).toEqual({ ok: true, applied: false, tasks: [{ plugin: 'ticker', command: marker, last_slot: '2026-09-21T12:00', missed_slot: '2026-09-22T12:00', action: 'skip' }] });
    expect(realCore.readPluginRecord(plugin()).task_runs).toEqual({ [marker]: '2026-09-21T12:00' });
    const applied = await resumeScheduler({ core: core(), projectRoot: root, now: new Date(2026, 8, 22, 14, 20), apply: true });
    expect(applied).toMatchObject({ ok: true, applied: true });
    expect(realCore.readPluginRecord(plugin()).task_runs).toEqual({ [marker]: '2026-09-22T12:00' });
    expect(realCore.readPluginRecord(plugin()).task_incidents).toEqual({});
    expect(calls).toHaveLength(0);
    expect((await resumeScheduler({ core: core(), projectRoot: root, now: new Date(2026, 8, 22, 14, 21) })).tasks).toEqual([]);
  });

  it('resume --apply --latest runs the latest missed slot once', async () => {
    writeManifest([{ intent: 'Daily tick', schedule: '0 12 * * *', command: 'tick --deep --json' }]);
    const marker = 'tick --deep --json';
    const plugin = () => realCore.discoverPlugins(root).find((p) => p.id === 'ticker');
    await realCore.patchPluginRecord(plugin(), { task_runs: { [marker]: '2026-09-21T12:00' } });
    const result = await resumeScheduler({ core: core(), projectRoot: root, now: new Date(2026, 8, 22, 14, 20), apply: true, latest: true });
    expect(result).toMatchObject({ ok: true, applied: true, tasks: [{ command: marker, missed_slot: '2026-09-22T12:00', action: 'run' }], runs: [{ plugin: 'ticker', command: marker, slot: '2026-09-22T12:00', ok: true }] });
    expect(calls).toHaveLength(1);
    expect(realCore.readPluginRecord(plugin()).task_runs).toEqual({ [marker]: '2026-09-22T12:00' });
  });

  it('records each failure, escalates one persistent incident, and opens a new incident after recovery', async () => {
    await run(new Date(2026, 8, 22, 12, 5));
    nextResult = { ok: false, exitCode: 1, output: "Unknown subcommand 'tick'\n", durationMs: 52 };
    const [first] = await run(new Date(2026, 8, 22, 12, 12));
    expect(first).toMatchObject({ ok: false, exitCode: 1, tail: "Unknown subcommand 'tick'" });
    expect(first.alert).toBeUndefined();
    const [result] = await run(new Date(2026, 8, 22, 12, 22));
    expect(result.alert).toEqual({ sent: true, error: null });
    await run(new Date(2026, 8, 22, 12, 32));
    expect(alerts).toHaveLength(1);
    expect(alerts[0]).toMatchObject({ command: 'tick --deep --json', slot: '2026-09-22T12:20', incident: { firstSlot: '2026-09-22T12:10', failures: 2 } });
    const failure = nextResult;
    nextResult = { ok: true, exitCode: 0 };
    await run(new Date(2026, 8, 22, 12, 42));
    nextResult = failure;
    await run(new Date(2026, 8, 22, 12, 52));
    await run(new Date(2026, 8, 22, 13, 2));
    expect(alerts.at(-1).incident.firstSlot).toBe('2026-09-22T12:50');
    expect(alerts).toHaveLength(2);
    const { listVfsEvents } = await import(path.join(PACKAGE_ROOT, 'src/core/ssss-operation-service.mjs'));
    const events = await listVfsEvents({ vaultRoot: path.join(root, 'home-agent', 'skills', 'total-recall', 'memory-vault') });
    const run_ = events.map((e) => e.payload).find((p) => p?.kind === 'plugin.task_run');
    expect(run_).toMatchObject({ plugin_id: 'ticker', ok: false, exit_code: 1 });
    expect(run_.output_tail).toMatch(/Unknown subcommand/);
    expect(events.map(event => event.payload)).toContainEqual(expect.objectContaining({ outcome: 'success', recovered_from: '2026-09-22T12:10' }));
  });

  it('retries one owner-declared transient failure and leaves a verified recovery unpaged', async () => {
    await run(new Date(2026, 8, 22, 12, 5));
    nextResult = [{ ok: false, exitCode: 1, stdout: JSON.stringify({ error: { retryable: true } }) }, { ok: true, exitCode: 0 }];
    const [result] = await run(new Date(2026, 8, 22, 12, 12));
    expect(result).toMatchObject({ ok: true, attempts: 2 });
    expect(calls).toHaveLength(2);
    expect(alerts).toEqual([]);
  });

  it('records both the exit reason and stderr for a bound command failure', async () => {
    const plugin = { id: 'automations', valid: true, manifest: { tasks: [{ command: 'unused', schedule: '0 0 * * *' }] } };
    const output = JSON.stringify({
      error: 'Composed command exited with code 7',
      stderr_tail: '[credential diagnostic omitted]\nPublisher process failed',
    });
    const events = [];
    let record = {};
    const [entry] = await run(new Date(2026, 8, 22, 12, 12), {
      bindings: () => [{ name: 'publisher', id: 'binding-test', schedule: '*/10 * * * *', createdAt: new Date(2026, 8, 22, 12, 5) }],
      core: {
        ...core(),
        discoverPlugins: () => [plugin],
        pluginExecutionEnabled: () => true,
        readPluginRecord: () => record,
        patchPluginRecord: async (_, changes) => { record = { ...record, ...changes }; },
        vaultForPluginsDir: () => root,
        appendVfsEvent: async (_, event) => { events.push(event); },
        runPluginCommand: async () => ({ ok: false, exitCode: 7, stdout: output, output }),
      },
    });
    expect(entry).toMatchObject({ exitCode: 7, tail: 'Composed command exited with code 7 | [credential diagnostic omitted] | Publisher process failed' });
    expect(events[0]).toMatchObject({kind: 'plugin.task_claim', run_id: entry.run_id, run_month: '2026-09'});
    expect(events[1]).toMatchObject({kind: 'plugin.task_run', run_id: entry.run_id, run_month: '2026-09'});
    expect(events[1].output_tail).toBe('Composed command exited with code 7\n[credential diagnostic omitted]\nPublisher process failed');
  });

  it('checkpoints composed slots in the actual SSSS store before dispatch and does not replay after an interrupted final save', async () => {
    const plugin = realCore.discoverPlugins(root).find(p => p.id === 'ticker');
    const binding = { name: 'fixture', id: 'binding-test', schedule: '*/10 * * * *', createdAt: new Date(2026, 8, 22, 12, 5) };
    // Use the isolated ticker record as the backing store for the synthetic Automations binding.
    const automation = { ...plugin, id: 'automations', manifest: { ...plugin.manifest, tasks: [{ command: 'unused', schedule: '0 0 * * *' }] } };
    let patchCalls = 0;
    let dispatches = 0;
    const actual = {
      ...core(),
      discoverPlugins: () => [automation],
      pluginExecutionEnabled: () => true,
      readPluginRecord: () => realCore.readPluginRecord(plugin),
      ensurePluginRecord: () => realCore.ensurePluginRecord(plugin),
      patchPluginRecord: async (_, patch) => {
        patchCalls++;
        if (patchCalls === 2) throw new Error('fixture final save interrupted');
        return realCore.patchPluginRecord(plugin, patch);
      },
      runPluginCommand: async (_, opts) => {
        dispatches++;
        const saved = realCore.readPluginRecord(plugin);
        expect(saved.task_runs['run binding-test']).toBe('2026-09-22T12:10');
        expect(saved.task_outcomes['run binding-test'].handled).toMatchObject({ slot: '2026-09-22T12:10', state: 'review', exit_code: null, run_id: opts.args.at(-1), run_month: '2026-09' });
        expect(opts.args.slice(0, 2)).toEqual(['binding-test', '--scheduled-run-id']);
        const { listVfsEvents } = await import(path.join(PACKAGE_ROOT, 'src/core/ssss-operation-service.mjs'));
        const events = await listVfsEvents({ vaultRoot: realCore.vaultForPluginsDir(plugin.pluginsDir) });
        expect(events.map(event => event.payload)).toContainEqual(expect.objectContaining({ kind: 'plugin.task_claim', run_id: opts.args.at(-1), slot: '2026-09-22T12:10' }));
        return { ok: true, exitCode: 0, output: '' };
      },
    };
    const options = { core: actual, bindings: () => [binding] };
    const [entry] = await run(new Date(2026, 8, 22, 12, 12), options);
    expect(entry.ok).toBe(true);
    expect(realCore.readPluginRecord(plugin).task_outcomes['run binding-test'].handled.state).toBe('review');
    expect(await run(new Date(2026, 8, 22, 12, 13), options)).toEqual([]);
    expect(dispatches).toBe(1);
  });

  it('refuses composed dispatch if the checkpoint fails or cannot be read back', async () => {
    const plugin = { id: 'automations', valid: true, manifest: { tasks: [{ command: 'unused', schedule: '0 0 * * *' }] } };
    const binding = { name: 'fixture', id: 'binding-test', schedule: '*/10 * * * *', createdAt: new Date(2026, 8, 22, 12, 5) };
    for (const patchPluginRecord of [async () => { throw new Error('fixture unavailable'); }, async () => {}]) {
      const [entry] = await run(new Date(2026, 8, 22, 12, 12), {
        bindings: () => [binding],
        core: {
          ...core(), discoverPlugins: () => [plugin], pluginExecutionEnabled: () => true,
          readPluginRecord: () => ({}), patchPluginRecord,
          runPluginCommand: async () => { throw new Error('must not dispatch'); },
        },
      });
      expect(entry).toMatchObject({ ok: false, tail: 'Composed slot checkpoint unavailable; no dispatch' });
    }
  });

  it('refuses a composed dispatch when the claim event cannot be recorded', async () => {
    const plugin = { id: 'automations', valid: true, manifest: { tasks: [{ command: 'unused', schedule: '0 0 * * *' }] } };
    const binding = { name: 'fixture', id: 'binding-test', schedule: '*/10 * * * *', createdAt: new Date(2026, 8, 22, 12, 5) };
    let record = {}, dispatches = 0;
    const [entry] = await run(new Date(2026, 8, 22, 12, 12), {
      bindings: () => [binding], core: {
        ...core(), discoverPlugins: () => [plugin], pluginExecutionEnabled: () => true,
        readPluginRecord: () => record, patchPluginRecord: async (_, changes) => { record = {...record, ...changes}; },
        vaultForPluginsDir: () => root, appendVfsEvent: async () => { throw new Error('fixture claim write failed'); },
        runPluginCommand: async () => { dispatches++; return {ok: true}; },
      },
    });
    expect(entry).toMatchObject({ok: false, tail: 'Composed slot checkpoint unavailable; no dispatch'});
    expect(dispatches).toBe(0);
    expect(record.task_outcomes['run binding-test'].handled.state).toBe('review');
  });

  it('holds subsequent composed slots until separate reconciliation proves the original run', async () => {
    const plugin = { id: 'automations', valid: true, manifest: { tasks: [{ command: 'unused', schedule: '0 0 * * *' }] } };
    const binding = { name: 'fixture', id: 'binding-test', schedule: '*/10 * * * *', createdAt: new Date(2026, 8, 22, 12, 5), recovery: {name:'recover',source:'/fixture/recover.mjs',digest:'a'.repeat(64)} };
    let record = {}, recovery = 'not_observed';
    const events = [], dispatch = [];
    const options = {bindings:()=>[binding], core:{
      ...core(), discoverPlugins:()=>[plugin], pluginExecutionEnabled:()=>true,
      readPluginRecord:()=>record, patchPluginRecord:async(_,changes)=>{record={...record,...changes};},
      vaultForPluginsDir:()=>root, appendVfsEvent:async(_,e)=>{events.push(e);},
      runPluginCommand:async(_,opts)=>{
        dispatch.push(opts.args);
        if (opts.args[1] !== '--reconcile-run-id') return {ok:false, exitCode:1, output:'fixture interruption'};
        const run_id = opts.args[2];
        const reconciliation = recovery === 'recorded' ? {state:'recorded',count:1,activity_id:'0d0194ccf851492dbe06b9d89e2df7bb',http_status:200} : {state:recovery,count: recovery==='multiple'?2:0};
        return {ok:true,exitCode:0,stdout:JSON.stringify({ok:true,run_id,run_month:'2026-09',reconciliation})};
      },
    }};
    const [failed] = await run(new Date(2026,8,22,12,12), options);
    expect(failed.ok).toBe(false);
    const runId=failed.run_id;
    expect(dispatch).toEqual([['binding-test','--scheduled-run-id',runId]]);
    const [absent] = await run(new Date(2026,8,22,12,13),options);
    expect(absent).toMatchObject({needsReview:true,reconciliation:{state:'not_observed'},run_id:runId});
    expect(await run(new Date(2026,8,22,12,14),options)).toEqual([]);
    recovery='multiple';
    expect((await run(new Date(2026,8,22,12,22),options))[0]).toMatchObject({needsReview:true,reconciliation:{state:'multiple'},slot:'2026-09-22T12:10'});
    expect(record.task_runs['run binding-test']).toBe('2026-09-22T12:10');
    recovery='recorded';
    const [resolved]=await run(new Date(2026,8,22,12,28),options);
    expect(resolved).toMatchObject({ok:true,outcome:'reconciled',run_id:runId});
    expect(record.task_outcomes['run binding-test'].handled).toMatchObject({state:'success',run_id:runId});
    expect(dispatch.slice(1)).toEqual(Array(3).fill(['binding-test','--reconcile-run-id',runId]));
    expect(events).toContainEqual(expect.objectContaining({kind:'plugin.task_reconciliation',run_id:runId,evidence:expect.objectContaining({state:'recorded'})}));
    await run(new Date(2026,8,22,12,32),options);
    expect(dispatch.at(-1)[1]).toBe('--scheduled-run-id');
    expect(dispatch.at(-1)[2]).not.toBe(runId);
  });

  it('records an explicit review outcome and avoids retrying a timed-out command', async () => {
    await run(new Date(2026, 8, 22, 12, 5));
    nextResult = { ok: false, exitCode: 2, stdout: '{"status":"review"}' };
    const [review] = await run(new Date(2026, 8, 22, 12, 12));
    expect(review).toMatchObject({ ok: true, needsReview: true });
    nextResult = { ok: false, exitCode: null, timedOut: true, stdout: '{"error":{"retryable":true}}' };
    const [timeout] = await run(new Date(2026, 8, 22, 12, 22));
    expect(timeout).toMatchObject({ ok: false, exitCode: 124, timedOut: true });
    expect(calls).toHaveLength(2);
    expect(alerts).toEqual([]);
  });
  it('records a handled review with its explicit request and zero exit code', async () => {
    await run(new Date(2026, 8, 22, 12, 1));
    nextResult = { ok: true, exitCode: 0, stdout: '{"status":"review","reviewSummary":"Review the package scope."}' };
    const [review] = await run(new Date(2026, 8, 22, 12, 12));
    expect(review).toMatchObject({ ok: true, exitCode: 0, needsReview: true, reviewSummary: 'Review the package scope.' });
  });

  it('records its deadline when a child emitted idle and closed with exit zero', async () => {
    await run(new Date(2026, 8, 22, 12, 5));
    nextResult = { ok: false, exitCode: 0, timedOut: true, stdout: '{"ok":true,"status":"idle"}' };
    const [timeout] = await run(new Date(2026, 8, 22, 12, 12));
    expect(timeout).toMatchObject({ ok: false, exitCode: 124, timedOut: true });
    const { listVfsEvents } = await import(path.join(PACKAGE_ROOT, 'src/core/ssss-operation-service.mjs'));
    const events = await listVfsEvents({ vaultRoot: path.join(root, 'home-agent', 'skills', 'total-recall', 'memory-vault') });
    expect(events.map(event => event.payload)).toContainEqual(expect.objectContaining({
      kind: 'plugin.task_run', ok: false, outcome: 'failed', exit_code: 124, child_exit_code: 0, timed_out: true,
    }));
  });

  it('runs a selected-node task only on the configured mesh node', async () => {
    writeManifest([{ intent: 'Tick', schedule: '*/10 * * * *', command: 'tick', placement: 'selected-node' }]);
    const other = { hostname: 'other.mesh.example', ip: '100.64.0.4' };
    const selected = { hostname: 'box.mesh.example', ip: '100.64.0.2' };
    const task = { command: 'tick', placement: 'selected-node' };
    expect(taskRunsOnNode(task, { task_nodes: { tick: 'box' } }, other, realCore.meshNodeKey)).toBe(false);
    expect(taskRunsOnNode(task, { task_nodes: { tick: 'box' } }, selected, realCore.meshNodeKey)).toBe(true);
    expect(taskRunsOnNode(task, {}, selected, realCore.meshNodeKey)).toBe(false);
    expect(await run(new Date(2026, 8, 22, 12, 5), { selfNode: other })).toEqual([]);
    const plugin = realCore.discoverPlugins(root).find((p) => p.id === 'ticker');
    await realCore.patchPluginRecord(plugin, { task_nodes: { tick: 'box' } });
    expect(await run(new Date(2026, 8, 22, 12, 5), { selfNode: selected })).toEqual([]);
    expect(await run(new Date(2026, 8, 22, 12, 12), { selfNode: other })).toEqual([]);
    expect(await run(new Date(2026, 8, 22, 12, 12), { selfNode: selected })).toHaveLength(1);
    expect(calls).toHaveLength(1);
  });

  it('runs nothing for a plugin switched off, and resumes when it is on again', async () => {
    const plugin = () => realCore.discoverPlugins(root).find((p) => p.id === 'ticker');
    await realCore.patchPluginRecord(plugin(), { task_runs: { 'tick --deep --json': '2026-01-01T12:00' } });
    await realCore.patchPluginRecord(plugin(), { runtime_enabled: false });
    expect(await run(new Date(2026, 0, 1, 12, 10))).toEqual([]);
    await realCore.patchPluginRecord(plugin(), { runtime_enabled: true });
    expect(await run(new Date(2026, 0, 1, 12, 10))).toHaveLength(1);
  });
});
