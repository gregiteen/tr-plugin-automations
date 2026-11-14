import { describe, it, expect, beforeAll, beforeEach, afterEach } from 'vitest';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  parseCron, cronMatches, latestDueSlot, minuteSlot, runDuePluginTasks, taskRunsOnNode,
  splitTaskCommand, taskTimeoutMs, outputTail, describeRun, loadCore,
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
    runPluginCommand: async (plugin, opts) => { calls.push({ id: plugin.id, ...opts }); return nextResult; },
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

  it('records a failed run with its output tail and alerts the operator', async () => {
    await run(new Date(2026, 8, 22, 12, 5));
    nextResult = { ok: false, exitCode: 1, output: "Unknown subcommand 'tick'\n", durationMs: 52 };
    const [result] = await run(new Date(2026, 8, 22, 12, 12));
    expect(result).toMatchObject({ ok: false, exitCode: 1, tail: "Unknown subcommand 'tick'", alert: { sent: true } });
    expect(alerts).toHaveLength(1);
    expect(alerts[0]).toMatchObject({ command: 'tick --deep --json', slot: '2026-09-22T12:10' });
    const { listVfsEvents } = await import(path.join(PACKAGE_ROOT, 'src/core/ssss-operation-service.mjs'));
    const events = await listVfsEvents({ vaultRoot: path.join(root, 'home-agent', 'skills', 'total-recall', 'memory-vault') });
    const run_ = events.map((e) => e.payload).find((p) => p?.kind === 'plugin.task_run');
    expect(run_).toMatchObject({ plugin_id: 'ticker', ok: false, exit_code: 1 });
    expect(run_.output_tail).toMatch(/Unknown subcommand/);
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
    const { setPluginActive } = await import(path.join(PACKAGE_ROOT, 'src/core/plugin-activation.mjs'));
    await setPluginActive('ticker', false, { projectRoot: root });
    expect(await run(new Date(2026, 0, 1, 12, 10))).toEqual([]);
    await setPluginActive('ticker', true, { projectRoot: root });
    expect(await run(new Date(2026, 0, 1, 12, 10))).toHaveLength(1);
  });
});
