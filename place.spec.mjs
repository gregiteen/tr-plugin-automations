import { expect, it } from 'vitest';
import { parseArgs } from './cli.mjs';
import { DEFAULT_AUTOMATIONS_NODE, placeTasks } from './place.mjs';

function fakeCore({ record = null } = {}) {
  const state = { record, patches: [] };
  const plugin = { valid: true, manifest: { tasks: [
    { command: 'maintenance', schedule: '*/15 * * * *', placement: 'selected-node' },
    { command: 'alerts check', schedule: '*/5 * * * *', placement: 'selected-node' },
    { command: 'per-node-task', schedule: '0 1 * * *', placement: 'per-node' },
  ] } };
  const load = async name => ({
    'plugin-loader': { getPlugin: id => (id === 'meta-harness' ? plugin : null) },
    'plugin-store': {
      readPluginRecord: () => state.record,
      ensurePluginRecord: async () => (state.record = {}),
      patchPluginRecord: async (p, patch) => { state.patches.push(patch); state.record = { ...state.record, ...patch }; },
    },
    mesh: {
      findMeshNode: host => (host === 'macmini.mesh.test' ? { hostname: host } : host === DEFAULT_AUTOMATIONS_NODE ? { hostname: 'cloud.mesh.test' } : null),
      getMeshSelf: () => ({ hostname: 'self.mesh.test' }),
    },
  })[name];
  return { state, load };
}

it('places every selected-node task, never a per-node one', async () => {
  const { state, load } = fakeCore();
  const result = await placeTasks('/core', { plugin: 'meta-harness', node: 'macmini.mesh.test' }, { load });
  expect(state.record.task_nodes).toEqual({ maintenance: 'macmini.mesh.test', 'alerts check': 'macmini.mesh.test' });
  expect(result.changed).toEqual(['maintenance', 'alerts check']);
});

it('places one task, keeps others, and writes nothing when unchanged', async () => {
  const { state, load } = fakeCore({ record: { task_nodes: { maintenance: 'old.mesh.test' } } });
  await placeTasks('/core', { plugin: 'meta-harness', task: 'alerts check', node: 'self' }, { load });
  expect(state.record.task_nodes).toEqual({ maintenance: 'old.mesh.test', 'alerts check': 'self.mesh.test' });
  const again = await placeTasks('/core', { plugin: 'meta-harness', task: 'alerts check', node: 'self' }, { load });
  expect(again.changed).toEqual([]);
  expect(state.patches).toHaveLength(1);
});

it('removes a placement with off', async () => {
  const { state, load } = fakeCore({ record: { task_nodes: { maintenance: 'a', 'alerts check': 'a' } } });
  await placeTasks('/core', { plugin: 'meta-harness', task: 'maintenance', off: true }, { load });
  expect(state.record.task_nodes).toEqual({ 'alerts check': 'a' });
});

it('refuses unknown plugins, tasks and nodes without writing', async () => {
  const { state, load } = fakeCore();
  await expect(placeTasks('/core', { plugin: 'nope', node: 'macmini.mesh.test' }, { load })).rejects.toThrow('not installed');
  await expect(placeTasks('/core', { plugin: 'meta-harness', task: 'per-node-task', node: 'macmini.mesh.test' }, { load })).rejects.toThrow('no selected-node task');
  await expect(placeTasks('/core', { plugin: 'meta-harness', node: 'ghost' }, { load })).rejects.toThrow('not recorded in the mesh');
  expect(state.patches).toEqual([]);
});

it('defaults placement to cloud when no node or --off is given', async () => {
  const { state, load } = fakeCore();
  const result = await placeTasks('/core', { plugin: 'meta-harness' }, { load });
  expect(result.node).toBe('cloud.mesh.test');
  expect(state.record.task_nodes).toEqual({
    maintenance: 'cloud.mesh.test',
    'alerts check': 'cloud.mesh.test',
  });
});

it('parses place, defaults to no explicit node, and rejects --node with --off', () => {
  expect(parseArgs(['place', 'hermes', '--node', 'self', '--json'])).toEqual({ command: 'place', plugin: 'hermes', task: null, node: 'self', off: false });
  expect(parseArgs(['place', 'meta-harness', '--task', 'alerts check', '--off'])).toMatchObject({ task: 'alerts check', off: true });
  expect(parseArgs(['place', 'hermes'])).toEqual({ command: 'place', plugin: 'hermes', task: null, node: null, off: false });
  expect(() => parseArgs(['place', 'hermes', '--node', 'a', '--off'])).toThrow('not both');
  expect(() => parseArgs(['place', '../x', '--off'])).toThrow('plugin id');
});
