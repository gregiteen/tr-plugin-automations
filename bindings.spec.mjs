import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { asTasks, manageBinding, readBindings, RUN_ID } from './bindings.mjs';
import { parseArgs } from './cli.mjs';

let home, cwd, source, record, spawn, options, dispatched;
const schedule = () => manageBinding('/runtime', { command: 'schedule', name: 'refresh', schedule: '0 9 * * 1' }, options);

beforeEach(() => {
  home = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), 'tr-bindings-')));
  cwd = path.join(home, 'project with spaces');
  fs.mkdirSync(cwd);
  source = path.join(cwd, 'refresh.mjs');
  dispatched = source;
  fs.writeFileSync(source, 'export default function refresh() {}');
  record = { name: 'refresh', scope: 'project', risk: 'write',
    code_sha256: createHash('sha256').update(fs.readFileSync(source)).digest('hex') };
  spawn = vi.fn(() => ({ status: 0 }));
  options = {
    home, cwd, spawn, now: () => new Date('2026-11-30T03:00:00Z'),
    loadOwner: async () => ({
      detectShadow: () => {},
      // Core's provider-aware dispatch resolution: null when a built-in or plugin takes the name.
      resolveCommand: () => (dispatched ? { path: dispatched, scope: 'project' } : null),
      readRegistry: () => record,
    }),
  };
});

afterEach(() => fs.rmSync(home, { recursive: true, force: true }));

it('registers one local binding, runs it from its workspace, and removes only the schedule', async () => {
  const binding = await schedule();
  expect((await schedule()).id).toBe(binding.id);
  expect(asTasks(readBindings(home))).toEqual([{
    intent: 'Run composed command refresh', command: 'run ' + binding.id,
    schedule: '0 9 * * 1', not_before: '2026-11-30T03:00:00.000Z',
    binding_id: binding.id, composed_command: 'refresh', timeout_ms: 125000,
  }]);
  const request = { command: 'run', name: binding.id };
  expect(await manageBinding('/runtime', request, { ...options, cwd: home })).toMatchObject({ ok: true });
  expect(spawn).toHaveBeenCalledWith(process.execPath, ['/runtime/bin/total-recall.mjs', 'refresh'],
    expect.objectContaining({ cwd, shell: false }));
  expect(await manageBinding('/runtime', { command: 'unschedule', name: 'refresh' }, options)).toMatchObject({ removed: true });
  expect(readBindings(home)).toEqual([]);
  expect(fs.existsSync(source)).toBe(true);
});

it('passes scheduled arguments literally and requires a new schedule to update them', async () => {
  const argv = ['--target', 'a path with spaces'];
  const request = parseArgs(['schedule', 'refresh', '--cron', '0 9 * * 1', '--', ...argv]);
  const first = await manageBinding('/runtime', request, options);
  await manageBinding('/runtime', { command: 'run', name: first.id }, options);
  expect(spawn).toHaveBeenCalledWith(process.execPath, ['/runtime/bin/total-recall.mjs', 'refresh', ...argv],
    expect.objectContaining({ cwd, shell: false }));
  await expect(manageBinding('/runtime', { ...request, args: ['--yes'] }, options)).rejects.toThrow(/risk-confirming/);
});

it('persists an approved deadline and projects a matching scheduler budget', async () => {
  const original = await schedule();
  const request = parseArgs(['schedule', 'refresh', '--cron', '0 9 * * 1', '--timeout-ms', '240000', '--', '--target', 'fixture']);
  const first = await manageBinding('/runtime', request, options);
  expect(first.id).toBe(original.id);
  expect(readBindings(home)[0].timeout_ms).toBe(240000);
  expect(asTasks(readBindings(home))[0].timeout_ms).toBe(255000);
  const before = readBindings(home)[0];
  await manageBinding('/runtime', request, {...options, now: () => new Date('2026-12-01T03:00:00Z')});
  expect(readBindings(home)[0]).toEqual(before);
  await manageBinding('/runtime', { command: 'run', name: first.id }, options);
  expect(spawn).toHaveBeenLastCalledWith(process.execPath, ['/runtime/bin/total-recall.mjs', 'refresh', '--target', 'fixture'],
    expect.objectContaining({timeout: 240000}));
  spawn.mockReturnValue({ status: null, error: {code: 'ETIMEDOUT'} });
  expect(await manageBinding('/runtime', {command: 'run', name: first.id}, options))
    .toMatchObject({ok: false, error: 'Composed command timed out after 240000 ms'});
  await expect(manageBinding('/runtime', {command: 'run', name: first.id, timeout_ms: 600000}, options)).rejects.toThrow(/Only schedule/);
});

it('rejects invalid or tampered deadline values before execution', async () => {
  for (const value of [0, 999, 585001, 1000.5, '1000', null]) {
    await expect(manageBinding('/runtime', {command: 'schedule', name: 'refresh', schedule: '0 9 * * 1', timeout_ms: value}, options)).rejects.toThrow(/timeout/);
  }
  for (const value of ['999', '585001', '1000.5', 'invalid']) {
    expect(() => parseArgs(['schedule', 'refresh', '--cron', '0 9 * * 1', '--timeout-ms', value])).toThrow(/timeout/);
  }
  expect(() => parseArgs(['schedule', 'refresh', '--cron', '0 9 * * 1', '--timeout-ms', '1000', '--timeout-ms', '2000'])).toThrow(/timeout/);
  expect(() => parseArgs(['run', 'refresh', '--timeout-ms', '1000'])).toThrow(/accepts only/);
  const binding = await schedule();
  const file = path.join(home, '.total-recall', 'automations', 'commands', binding.id + '.json');
  fs.writeFileSync(file, JSON.stringify({...readBindings(home)[0], timeout_ms: 585001}));
  await expect(manageBinding('/runtime', {command: 'run', name: binding.id}, options)).rejects.toThrow(/Invalid automation binding/);
  expect(spawn).not.toHaveBeenCalled();
});

it('pins a distinct read reconciler, verifies binding revision and exposes only receipt evidence', async () => {
  const reconcileSource = path.join(cwd, 'recover.mjs');
  fs.writeFileSync(reconcileSource, 'export async function run() {}');
  let recoveryRisk = 'read';
  const owner = async () => ({
    detectShadow: () => {},
    resolveCommand: name => ({path: name === 'recover' ? reconcileSource : source, scope: 'project'}),
    readRegistry: name => name === 'recover' ? {name, scope: 'project', risk: recoveryRisk, code_sha256: createHash('sha256').update(fs.readFileSync(reconcileSource)).digest('hex')} : record,
  });
  const opts = {...options, loadOwner: owner};
  const request = parseArgs(['schedule', 'refresh', '--cron', '0 9 * * 1', '--reconcile', 'recover', '--', 'profile-a']);
  recoveryRisk = 'write';
  await expect(manageBinding('/runtime', request, opts)).rejects.toThrow(/registered read command/);
  recoveryRisk = 'read';
  const binding = await manageBinding('/runtime', request, opts);
  expect(readBindings(home)[0].recovery).toMatchObject({name: 'recover', source: reconcileSource});
  const revision = asTasks(readBindings(home))[0].recovery_revision;
  const run_id = 'a47aa77d-e5a3-4464-9f9b-188a2178f0dc', month = '2026-12';
  const activity_id = '0d0194ccf851492dbe06b9d89e2df7bb';
  const runRequest = parseArgs(['run', binding.id, '--reconcile-run-id', run_id]);
  const checkpoint = {state: 'review', run_id, run_month: month, recovery_revision: revision};
  const recover = value => {
    spawn.mockReturnValue({status: 0, stdout: JSON.stringify({ok: true, data: value})});
    return manageBinding('/runtime', runRequest, {...opts, readCheckpoint: async () => checkpoint});
  };
  const row = {activity_id, http_status: 200, private_payload: 'never output'};
  expect(await recover({run_id, month, state: 'recorded', receipts: [row]})).toMatchObject({ok: true, run_id, reconciliation: {state: 'recorded', count: 1, activity_id, http_status: 200}});
  expect(spawn.mock.lastCall[1]).toEqual(['/runtime/bin/total-recall.mjs', 'recover', 'profile-a']);
  expect(spawn.mock.lastCall[2].env.TR_AUTOMATION_RUN_ID).toBe(run_id);
  expect(JSON.stringify(await recover({run_id, month, state: 'recorded', receipts: [row]}))).not.toContain('private_payload');
  for (const [state, receipts, projected] of [['not_observed', [], 'not_observed'], ['multiple', [row, {...row, activity_id: '1d0194ccf851492dbe06b9d89e2df7bb'}], 'multiple'], ['recorded', [{...row,http_status:403}], 'failed_receipt']]) {
    expect(await recover({run_id, month, state, receipts})).toMatchObject({ok: true,reconciliation:{state:projected}});
  }
  for (const data of [{run_id:'wrong',month,state:'recorded',receipts:[row]}, {run_id,month,state:'multiple',receipts:[row,row]}, {run_id,month,state:'recorded',receipts:[]}]) {
    expect(await recover(data)).toMatchObject({ok:false,reconciliation:{state:'unavailable'}});
  }
  const dispatchRequest = parseArgs(['run', binding.id, '--scheduled-run-id', run_id]);
  spawn.mockReturnValue({status:0,stdout:JSON.stringify({ok:true,data:{run_id,month,receipt:{run_id,activity_id,status:'recorded'},result:'private'}})});
  expect(await manageBinding('/runtime',dispatchRequest,{...opts,readCheckpoint:async()=>checkpoint})).toEqual({ok:true,id:binding.id,name:'refresh',run_id,run_month:month,exit_code:0,receipt:{activity_id,status:'recorded'}});
  spawn.mockReturnValue({status:0,stdout:'{}'});
  expect(await manageBinding('/runtime',dispatchRequest,{...opts,readCheckpoint:async()=>checkpoint})).toMatchObject({ok:false,error:'Composed workflow receipt not confirmed; reconciliation required'});
  spawn.mockReturnValue({status:1,stderr:'private diagnostic'});
  expect(await manageBinding('/runtime',dispatchRequest,{...opts,readCheckpoint:async()=>checkpoint})).toMatchObject({ok:false,stderr_tail:null});
  spawn.mockClear();
  await expect(manageBinding('/runtime', runRequest, {...opts,readCheckpoint:async()=>({...checkpoint,recovery_revision:'bad'})})).rejects.toThrow(/revision/);
  fs.appendFileSync(reconcileSource, '\n// changed');
  await expect(recover({run_id,month,state:'recorded',receipts:[row]})).rejects.toThrow(/Approved reconciliation command changed/);
  expect(spawn).not.toHaveBeenCalled();
});

it('passes only the verified scheduled correlation context, and generates a fresh manual identity', async () => {
  const binding = await schedule();
  const run_id = 'a47aa77d-e5a3-4464-9f9b-188a2178f0dc';
  const request = parseArgs(['run', binding.id, '--scheduled-run-id', run_id]);
  const readCheckpoint = vi.fn(async () => ({state: 'review', run_id, run_month: '2026-12'}));
  const result = await manageBinding('/runtime', request, {...options, readCheckpoint});
  expect(result).toMatchObject({ok: true, run_id, run_month: '2026-12'});
  expect(spawn.mock.lastCall[2].env).toMatchObject({
    TR_AUTOMATION_RUN_ID: run_id, TR_AUTOMATION_RUN_MONTH: '2026-12', TR_AUTOMATION_BINDING_ID: binding.id,
  });
  const first = await manageBinding('/runtime', {command: 'run', name: binding.id}, options);
  const second = await manageBinding('/runtime', {command: 'run', name: binding.id}, options);
  expect(first.run_id).toMatch(RUN_ID);
  expect(first.run_id).not.toBe(second.run_id);
  expect(first.run_id).not.toBe(run_id);
  expect(second.run_month).toBe('2026-11');
  expect(spawn.mock.lastCall[2].env.TR_AUTOMATION_RUN_ID).toBe(second.run_id);
  spawn.mockClear();
  for (const checkpoint of [null, {state: 'success', run_id, run_month: '2026-12'}, {state: 'review', run_id: first.run_id, run_month: '2026-12'}, {state: 'review', run_id, run_month: 'bad'}]) {
    await expect(manageBinding('/runtime', request, {...options, readCheckpoint: async () => checkpoint})).rejects.toThrow(/checkpoint/);
  }
  expect(spawn).not.toHaveBeenCalled();
  expect(() => parseArgs(['run', binding.id, '--scheduled-run-id', 'bad'])).toThrow(/accepts only/);
});

it('reports the redacted, bounded stderr tail and exit code of a real child', async () => {
  const runtime = path.join(home, 'runtime');
  const bin = path.join(runtime, 'bin');
  fs.mkdirSync(bin, { recursive: true });
  fs.writeFileSync(path.join(bin, 'total-recall.mjs'), `
    console.error('x'.repeat(2000));
    console.error('Password: test-value');
    console.error('Publisher could not reach its host');
    process.exitCode = 7;
  `);
  const binding = await schedule();
  const result = await manageBinding(runtime, { command: 'run', name: binding.id }, { ...options, spawn: spawnSync });
  expect(result).toMatchObject({ ok: false, exit_code: 7, error: 'Composed command exited with code 7' });
  expect(result.stderr_tail).toHaveLength(1000);
  expect(result.stderr_tail).toMatch(/\[credential diagnostic omitted\]\nPublisher could not reach its host$/);
  expect(result.stderr_tail).not.toContain('test-value');
});

it.each([
  [{ status: 3 }, 3, 'Composed command exited with code 3'],
  [{ status: null, signal: 'SIGTERM' }, 1, 'Composed command terminated by SIGTERM'],
  [{ status: null, error: { code: 'ETIMEDOUT' } }, 1, 'Composed command timed out after 110000 ms'],
  [{ status: null, error: { code: 'ENOENT' } }, 1, 'Composed command runner failed (ENOENT)'],
])('reports the reason when the failed child emitted no stderr (%j)', async (child, exitCode, error) => {
  const binding = await schedule();
  spawn.mockReturnValue(child);
  expect(await manageBinding('/runtime', { command: 'run', name: binding.id }, options))
    .toMatchObject({ ok: false, exit_code: exitCode, error, stderr_tail: null });
});

it('refuses changed source, gated commands, and malformed cron without executing', async () => {
  const binding = await schedule();
  fs.appendFileSync(source, '\n// edited');
  await expect(manageBinding('/runtime', { command: 'run', name: binding.id }, options))
    .rejects.toThrow(/registered digest/);
  record.risk = 'production-deploy';
  await expect(schedule()).rejects.toThrow(/registered read or write/);
  await expect(manageBinding('/runtime', { command: 'schedule', name: 'refresh', schedule: ',0 9 * * 1' }, options))
    .rejects.toThrow(/Invalid cron field/);
  expect(spawn).not.toHaveBeenCalled();
});

it('refuses to run when the CLI stops dispatching to the registered command', async () => {
  const binding = await schedule();
  dispatched = null;
  await expect(manageBinding('/runtime', { command: 'run', name: binding.id }, options)).rejects.toThrow(/No registered Composable CLI command/);
  expect(spawn).not.toHaveBeenCalled();
});

it('parses a cron as one argument and rejects execution overrides', () => {
  expect(parseArgs(['schedule', 'refresh', '--cron', '0 9 * * 1', '--json']))
    .toEqual({ command: 'schedule', name: 'refresh', schedule: '0 9 * * 1' });
  expect(() => parseArgs(['run', 'refresh', '--yes'])).toThrow(/accepts only/);
});
