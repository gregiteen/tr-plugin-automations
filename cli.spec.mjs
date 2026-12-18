import { expect, it, vi } from 'vitest';
import { parseArgs, run, runDream } from './cli.mjs';
import { advanceDreamCycle } from './dream-schedule.mjs';
it('supports host argv and direct arguments and exposes help without host imports', async () => {
  expect(parseArgs(['node', 'cli', 'automations', 'list', '--local'])).toMatchObject({ command: 'list', localOnly: true });
  let output = ''; await run(['--help'], { write: text => { output += text; } }); expect(output).toContain('cancel <id>');
});
it.each([['list', '--bad'], ['list', '--source', 'wrong'], ['list', '--node'], ['show', '../path'], ['cancel', 'task-queue:00000000000000000000', '--node', 'x'], ['list', '--source', 'daemon', '--source', 'daemon']])('rejects invalid arguments %j', (...args) => expect(() => parseArgs(args)).toThrow());
it('show requires exactly one record and status preserves partial coverage', async () => {
  const deps = { packageRoot: '/unused', write: () => {}, inventory: async () => ({ schema_version: 1, complete: false, nodes: [{ node_id: 'n', status: 'partial', coverage: [{ source: 'daemon', status: 'error' }], automations: [] }] }) };
  await expect(run(['show', 'task-queue:00000000000000000000'], deps)).rejects.toThrow('not found');
  expect(await run(['status'], deps)).toMatchObject({ complete: false, nodes: [{ status: 'partial', counts: {} }] });
});

it.each(['list', 'status'])('%s reports queue depth from records or node automations', async command => {
  for (const [pendingCount, queueDepthWarning] of [[0, false], [100, false], [101, true]]) {
    const records = [
      ...Array.from({ length: pendingCount }, (_, index) => ({
        source: index % 2 ? 'task-queue' : 'research-queue', state: index % 2 ? 'pending' : 'queued',
      })),
      ...Array.from({ length: 150 }, () => ({ source: 'agent-platforms', state: 'queued' })),
      ...['running', 'completed', 'failed', 'cancelled'].map(state => ({ state })),
    ];
    for (const inventory of [
      { nodes: [{ automations: records.slice(0, 50) }, { automations: records.slice(50) }] },
      { records, nodes: [{ automations: [{ state: 'pending' }] }] },
    ]) {
      const write = vi.fn();
      const result = await run([command], { packageRoot: '/unused', write, inventory: async () => inventory });
      const expected = { pendingCount, queueDepthThreshold: 100, queueDepthWarning };
      expect(result).toMatchObject(expected);
      expect(JSON.parse(write.mock.calls[0][0])).toMatchObject(expected);
    }
  }
});

it.each(['list', 'status'])('%s preserves an explicitly empty records array', async command => {
  const inventory = { records: [], nodes: [{ automations: [{ state: 'pending' }, { state: 'queued' }] }] };
  expect(await run([command], { packageRoot: '/unused', write: () => {}, inventory: async () => inventory }))
    .toMatchObject({ pendingCount: 0, queueDepthThreshold: 100, queueDepthWarning: false });
});

const supported = { status: 0, stdout: 'Usage: dream --all-brains --json', stderr: '' };
const dreamSpawn = child => vi.fn().mockReturnValueOnce(supported).mockReturnValueOnce(child);
it('runs all brains through core without a shell and preserves per-brain results', async () => {
  const results = [{ brain: 'global', ok: true }, { brain: 'project', status: 'success' }];
  const spawnSync = dreamSpawn({ status: 0, stdout: JSON.stringify({ results }) });
  const setExitCode = vi.fn(), write = vi.fn();
  expect(await run(['dream', '--all-brains', '--json'], { spawnSync, setExitCode, write })).toEqual({ ok: true, exit_code: 0, child_exit_code: 0, results });
  expect(spawnSync.mock.calls.map(call => call.slice(0, 2))).toEqual([
    ['total-recall', ['dream', '--help']], ['total-recall', ['dream', '--all-brains', '--json']],
  ]);
  expect(spawnSync.mock.calls[1][2]).toMatchObject({ shell: false, encoding: 'utf8', timeout: 1800000 });
  expect(JSON.parse(write.mock.calls[0][0]).results).toEqual(results);
  expect(setExitCode).not.toHaveBeenCalled();
});
it('refuses old core before it can ignore --all-brains', () => {
  const spawn = vi.fn(() => ({ status: 0, stdout: 'dream --global --project' }));
  expect(runDream(spawn)).toMatchObject({ ok: false, exit_code: 1, error: expect.stringContaining('does not support --all-brains') });
  expect(spawn).toHaveBeenCalledTimes(1);
});
it.each([['dream'], ['dream', '--json'], ['dream', '--all-brains', '--local'], ['dream', '--all-brains', '--all-brains'], ['dream', '--all-brains', '--vault', '/x']])('rejects invalid dream arguments %j', (...args) => {
  expect(() => parseArgs(args)).toThrow('dream requires --all-brains');
});
it('reports core failure status and partial brain results to the host', async () => {
  const results = [{ brain: 'global', ok: true }, { brain: 'project', ok: false, error: 'unavailable' }];
  const setExitCode = vi.fn();
  const result = await run(['dream', '--all-brains'], { spawnSync: dreamSpawn({ status: 7, stdout: JSON.stringify({ results }), stderr: 'failed brain' }), setExitCode, write: () => {} });
  expect(result).toMatchObject({ ok: false, exit_code: 7, child_exit_code: 7, results });
  expect(setExitCode).toHaveBeenCalledWith(7);
});
it.each([
  { status: 0, stdout: 'done' },
  { status: 0, stdout: '{"results":[]}' },
  { status: 0, stdout: '{"results":[null]}' },
  { status: 0, stdout: '{"results":[{}]}' },
  { status: 0, stdout: '{"results":[{"ok":false}]}' },
  { status: 0, stdout: '{"results":[{"ok":true,"exit_code":1}]}' },
  { status: 0, stdout: '{"ok":false,"results":[{"ok":true}]}' },
  { status: 2, stderr: 'Unknown option --all-brains' },
  { status: null, signal: 'SIGTERM' },
  { status: null, error: Object.assign(Error('timed out'), { code: 'ETIMEDOUT' }) },
])('never reports failed or missing dream results as success: %j', child => {
  expect(runDream(dreamSpawn(child))).toMatchObject({ ok: false, exit_code: expect.any(Number) });
});
it('reports an unavailable core executable and help failures', () => {
  expect(runDream(() => ({ status: null, error: Error('ENOENT') }))).toMatchObject({ ok: false, error: expect.stringContaining('ENOENT') });
  expect(runDream(() => { throw Error('spawn failed'); })).toMatchObject({ ok: false, error: expect.stringContaining('spawn failed') });
});
it('reads one per-brain report among core log lines', () => {
  expect(runDream(dreamSpawn({ status: 0, stdout: 'starting\n{"results":[{"brain":"global","ok":true}]}\n{"level":"info"}\n' }))).toMatchObject({ ok: true });
});

it('checkpoints completed brains, retries an individual failure, and finishes the same cycle on a later slot', async () => {
  let state = null;
  let now = new Date(2026, 10, 30, 3).getTime();
  const targets = Array.from({ length: 6 }, (_, index) => ({ brainDir: `/fixture/brain-${index}`, root: `/fixture/repo-${index}` }));
  const store = { read: () => structuredClone(state), write: value => { state = structuredClone(value); } };
  const work = vi.fn(async brain => {
    now += 85_000;
    return brain === targets[0] && work.mock.calls.length === 1 ? { ok: false, error: 'fixture failed' } : { ok: true };
  });
  const step = () => advanceDreamCycle({ targets, store, run: work, clock: () => now });
  expect(await step()).toMatchObject({ status: 'in-progress', remaining: 3 });
  expect(work.mock.calls.map(([brain]) => brain)).toEqual(targets.slice(0, 4));
  expect(await step()).toMatchObject({ status: 'success', remaining: 0 });
  expect(work.mock.calls.map(([brain]) => brain)).toEqual([...targets, targets[0]]);
  expect(await step()).toMatchObject({ status: 'idle' });
  expect(work).toHaveBeenCalledTimes(7);
});

it('returns the nightly cycle as failed after its per-brain recovery attempt also fails', async () => {
  let state = null;
  const targets = [{ brainDir: '/fixture/brain', root: '/fixture/repo' }];
  const options = { targets, store: { read: () => structuredClone(state), write: value => { state = structuredClone(value); } },
    run: async () => ({ ok: false, error: 'fixture still unavailable' }) };
  expect(await advanceDreamCycle(options)).toMatchObject({ ok: true, status: 'in-progress', remaining: 1 });
  expect(await advanceDreamCycle(options)).toMatchObject({ ok: false, status: 'failed', failed: [{ brain: '/fixture/repo', error: 'fixture still unavailable' }] });
});
it('preserves successful checkpoints and recovers exhausted legacy attempts after a worker upgrade', async () => {
  const targets = [{ brainDir: '/first', root: '/first' }, { brainDir: '/second', root: '/second' }];
  let state = { records: { '/first': { ok: true, attempts: 1 }, '/second': { ok: false, attempts: 2, error: 'timed out' } } };
  const store = { read: () => structuredClone(state), write: value => { state = structuredClone(value); } };
  const run = vi.fn(async () => ({ ok: true }));
  expect(await advanceDreamCycle({ targets, store, run })).toMatchObject({ status: 'success', succeeded: 2, remaining: 0 });
  expect(run).toHaveBeenCalledExactlyOnceWith(targets[1], 90_000);
  expect(state.records['/first'].attempts).toBe(1);
});
it('requires a local terminal for a failed plugin task receipt', async () => {
  const id = 'plugin-tasks:00000000000000000000';
  expect(() => parseArgs(['list', '--local', '--receipt'])).toThrow('requires show');
  expect(() => parseArgs(['show', id, '--receipt'])).toThrow('requires show');
  expect(parseArgs(['show', id, '--local', '--receipt'])).toMatchObject({ receipt: true });
  await expect(run(['show', id, '--local', '--receipt'])).rejects.toThrow('requires a local terminal');
});

it('reads only the source named by a single automation ID', async () => {
  const id = 'plugin-tasks:00000000000000000000';
  const automation = { id, source: 'plugin-tasks' };
  const result = await run(['show', id, '--local'], {
    packageRoot: '/fixture', write: () => {},
    inventory: async (root, options) => {
      expect(root).toBe('/fixture');
      expect(options).toMatchObject({ localOnly: true, source: 'plugin-tasks' });
      return { nodes: [{ automations: [automation] }] };
    },
  });
  expect(result.automation).toEqual(automation);
});


it('queue prune previews by default and delegates explicit apply to the owner', async () => {
  const pruneQueues = vi.fn(async (root, options) => ({ ok: true, applied: options.apply, brains: [] }));
  const write = vi.fn(), setExitCode = vi.fn();
  const deps = { packageRoot: '/fixture', pruneQueues, write, setExitCode };
  expect(await run(['queue','prune'], deps)).toMatchObject({ok:true,applied:false});
  expect(await run(['queue','prune','--apply','--json'], deps)).toMatchObject({ok:true,applied:true});
  expect(pruneQueues.mock.calls).toEqual([['/fixture',{apply:false}],['/fixture',{apply:true}]]);
  expect(setExitCode).not.toHaveBeenCalled();
  expect(() => parseArgs(['queue','prune','--apply','--dry-run'])).toThrow();
  expect(() => parseArgs(['queue','unknown'])).toThrow();
});
it('queue prune exposes owner failures and does not report success', async () => {
  const setExitCode = vi.fn();
  const result = await run(['queue','prune'], {packageRoot:'/fixture',write:()=>{},setExitCode,
    pruneQueues: async () => ({ok:false,applied:false,failures:[{error:'fixture failure'}]})});
  expect(result.ok).toBe(false);
  expect(setExitCode).toHaveBeenCalledWith(1);
});

it('resume previews by default and delegates apply and latest to the scheduler owner', async () => {
  expect(parseArgs(['resume'])).toEqual({ command: 'resume', apply: false, latest: false });
  expect(parseArgs(['node', 'cli', 'automations', 'resume', '--apply', '--latest', '--json'])).toEqual({ command: 'resume', apply: true, latest: true });
  expect(() => parseArgs(['resume', '--bogus'])).toThrow('Unknown option');
  const resume = vi.fn(async (options) => ({ ok: true, applied: options.apply === true, tasks: [], core: options.core }));
  const core = { discoverPlugins: () => [] };
  const write = vi.fn(), setExitCode = vi.fn();
  const deps = { packageRoot: '/fixture', core, resume, write, setExitCode };
  expect(await run(['resume'], deps)).toMatchObject({ ok: true, applied: false });
  expect(await run(['resume', '--apply'], deps)).toMatchObject({ ok: true, applied: true, core });
  expect(await run(['resume', '--apply', '--latest', '--json'], deps)).toMatchObject({ ok: true, applied: true });
  expect(resume.mock.calls.map(c => [c[0].apply, c[0].latest])).toEqual([[false, false], [true, false], [true, true]]);
  expect(resume.mock.calls.every(c => c[0].core === core)).toBe(true);
  expect(setExitCode).not.toHaveBeenCalled();
});
it('resume reports owner failure and exposes a non-zero exit code', async () => {
  const setExitCode = vi.fn();
  const result = await run(['resume', '--apply'], { packageRoot: '/fixture', write: () => {}, setExitCode,
    core: {}, resume: async () => ({ ok: false, error: 'fixture failure' }) });
  expect(result.ok).toBe(false);
  expect(setExitCode).toHaveBeenCalledWith(1);
});
