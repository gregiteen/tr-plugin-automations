import { expect, it } from 'vitest';
import { parseArgs, run } from './cli.mjs';
it('supports host argv and direct arguments and exposes help without host imports', async () => {
  expect(parseArgs(['node', 'cli', 'user-automations', 'list', '--local'])).toMatchObject({ command: 'list', localOnly: true });
  let output = ''; await run(['--help'], { write: text => { output += text; } }); expect(output).toContain('cancel <id>');
});
it.each([['list', '--bad'], ['list', '--source', 'wrong'], ['list', '--node'], ['show', '../path'], ['cancel', 'task-queue:00000000000000000000', '--node', 'x'], ['list', '--source', 'daemon', '--source', 'daemon']])('rejects invalid arguments %j', (...args) => expect(() => parseArgs(args)).toThrow());
it('show requires exactly one record and status preserves partial coverage', async () => {
  const deps = { packageRoot: '/unused', write: () => {}, inventory: async () => ({ schema_version: 1, complete: false, nodes: [{ node_id: 'n', status: 'partial', coverage: [{ source: 'daemon', status: 'error' }], automations: [] }] }) };
  await expect(run(['show', 'task-queue:00000000000000000000'], deps)).rejects.toThrow('not found');
  expect(await run(['status'], deps)).toMatchObject({ complete: false, nodes: [{ status: 'partial', counts: {} }] });
});
it('requires a local terminal for a failed plugin task receipt', async () => {
  const id = 'plugin-tasks:00000000000000000000';
  expect(() => parseArgs(['list', '--local', '--receipt'])).toThrow('requires show');
  expect(() => parseArgs(['show', id, '--receipt'])).toThrow('requires show');
  expect(parseArgs(['show', id, '--local', '--receipt'])).toMatchObject({ receipt: true });
  await expect(run(['show', id, '--local', '--receipt'])).rejects.toThrow('requires a local terminal');
});
