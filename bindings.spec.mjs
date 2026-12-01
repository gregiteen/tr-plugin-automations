import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { asTasks, manageBinding, readBindings } from './bindings.mjs';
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
    binding_id: binding.id, composed_command: 'refresh',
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
