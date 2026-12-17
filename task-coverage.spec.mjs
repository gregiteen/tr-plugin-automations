import { expect, it, vi } from 'vitest';
import { scheduledTasks, sourceAdapters, SOURCES } from './adapters.mjs';
import { meshAutomationInventory } from './inventory.mjs';

const task = { command: 'check', placement: 'selected-node', schedule: '* * * * *' };
const plugin = { id: 'fixture', valid: true, activation: { enabled: true }, tasks: [task] };

it('reports canonical missing and blank selections as unplaced without inferring peer placement', () => {
  for (const task_nodes of [{}, { check: '  ' }]) {
    expect(scheduledTasks([{ ...plugin, task_nodes }])[0]).toMatchObject({
      state: 'unplaced', placement_state: 'unplaced', selected_node: null, enabled: true, runner_available: false,
    });
  }
  expect(scheduledTasks([plugin])[0]).toMatchObject({ placement_state: 'unknown', state: 'declared', runner_available: null });
  expect(scheduledTasks([{ ...plugin, task_nodes: { check: ' node-a ' } }])[0]).toMatchObject({ placement_state: 'selected', selected_node: 'node-a', state: 'declared' });
  expect(scheduledTasks([{ ...plugin, tasks: [{ ...task, placement: 'per-node' }] }])[0]).toMatchObject({ placement_state: 'per-node', state: 'declared' });
});

it.each([
  [{ valid: false }, 'invalid'],
  [{ activation: { enabled: false } }, 'disabled'],
])('preserves invalid or disabled state for an unplaced task', (override, state) => {
  expect(scheduledTasks([{ ...plugin, ...override, task_nodes: {} }])[0]).toMatchObject({ state, placement_state: 'unplaced' });
});

it('reads canonical placements through the owner without modifying records or the plugin description', async () => {
  const discovered = Object.freeze({ id: plugin.id, valid: true, manifest: Object.freeze({ name: 'Fixture', tasks: [task] }), pluginsDir: '/fixture/plugins', scope: 'global' });
  const readPluginRecord = vi.fn(() => ({ task_nodes: { check: 'node-a' } }));
  const adapters = await sourceAdapters({ node_id: 'n', projectRoot: '/fixture', home: '/fixture', brains: [], modules: {
    'plugin-store': { readPluginRecord },
    'plugin-loader': { discoverPlugins: () => [discovered] },
    'plugin-state': { pluginActivation: () => ({ enabled: true }) },
    'ssss-operation-service': { listVfsEvents: () => [] },
  } });
  expect((await adapters['plugin-tasks']())[0]).toMatchObject({ selected_node: 'node-a', placement_state: 'selected' });
  expect(readPluginRecord).toHaveBeenCalledWith(discovered);
  readPluginRecord.mockReturnValue(null);
  expect((await adapters['plugin-tasks']())[0].state).toBe('unplaced');
});

const marker = '2026-11-09T10:00';
it('uses the local scheduler projection without replaying history in the compact view', async () => {
  const handled = { at: '2026-11-09T17:00:00Z', slot: marker, state: 'failed', exit_code: 124 };
  const listVfsEvents = vi.fn(() => { throw new Error('History replay is not part of activity'); });
  const discovered = { id: plugin.id, valid: true, manifest: { name: 'Fixture', tasks: [task] } };
  const adapter = (await sourceAdapters({ node_id: 'n', activity: true, projectRoot: '/fixture', home: '/fixture', modules: {
    'plugin-store': { readPluginRecord: () => ({ task_runs: { check: marker },
      task_outcomes: { check: { node_id: 'n', latest: handled, handled } } }) },
    'plugin-loader': { discoverPlugins: () => [discovered] },
    'plugin-state': { pluginActivation: () => ({ enabled: true }) },
    'ssss-operation-service': { listVfsEvents },
  } }))['plugin-tasks'];
  const result = await adapter();
  expect(result.status).toBe('ok');
  expect(result.records[0]).toMatchObject({ last_run: handled, last_handled_outcome: handled });
  expect(listVfsEvents).not.toHaveBeenCalled();
});
const event = (slot, ok, at, extra = {}) => ({ timestamp: at, payload: {
  kind: 'plugin.task_run', plugin_id: 'fixture', command: 'check', slot, ok, exit_code: ok ? 0 : 9, ...extra,
} });
async function outcomes(events, last_run = marker) {
  const adapters = await sourceAdapters({ node_id: 'n', projectRoot: '/fixture', home: '/fixture', brains: [{ brainDir: '/fixture/global' }, { brainDir: '/fixture/project' }], modules: {
    'plugin-loader': { discoverPlugins: () => [{ id: plugin.id, valid: true, manifest: { name: 'Fixture', tasks: [{ ...task, placement: 'per-node' }] } }] },
    'plugin-state': { pluginActivation: () => ({ enabled: true }) },
    'plugin-store': { readPluginRecord: () => ({ task_runs: { check: last_run } }) },
    'ssss-operation-service': { listVfsEvents: ({ vaultRoot }) => events[vaultRoot.includes('/global') ? 0 : 1] || [] },
  } });
  return (await adapters['plugin-tasks']())[0];
}

it('does not assign an older success to a newer handled marker', async () => {
  const record = await outcomes([[event('2026-11-08T10:00', true, '2026-11-08T17:01:00Z')]]);
  expect(record.last_run).toMatchObject({ state: 'success', slot: '2026-11-08T10:00' });
  expect(record.last_handled_outcome).toEqual({ slot: marker, state: 'unknown' });
  expect(record.last_handled_slot).toBe(marker);
});

it('normalizes a historical runner timeout that retained exit zero', async () => {
  const record = await outcomes([[event(marker, false, '2026-11-09T17:00:00Z', {
    exit_code: 0, timed_out: true, outcome: 'failed',
  })]]);
  expect(record.last_run).toMatchObject({ state: 'failed', exit_code: 124 });
  expect(record.last_handled_outcome).toMatchObject({ state: 'failed', exit_code: 124 });
});

it('matches an exact handled slot across brains and keeps a newer real outcome separate', async () => {
  const record = await outcomes([
    [event(marker, false, '2026-11-09T17:01:00Z'), event('2026-11-09T11:00', true, '2026-11-09T18:01:00Z')],
    [event(marker, true, '2026-11-09T17:02:00Z')],
  ]);
  expect(record.last_handled_outcome).toMatchObject({ slot: marker, state: 'success', at: '2026-11-09T17:02:00Z' });
  expect(record.last_run).toMatchObject({ slot: '2026-11-09T11:00', state: 'success' });
  expect(record.last_handled_slot).toBe(marker);
});

it('keeps initialization and missing or malformed outcomes unknown', async () => {
  expect((await outcomes([])).last_handled_outcome).toEqual({ slot: marker, state: 'unknown' });
  const record = await outcomes([[event(marker, undefined, '2026-11-09T17:00:00Z')]]);
  expect(record.last_handled_outcome.state).toBe('unknown');
  expect(record.last_run.state).toBe('unknown');
  const withoutMarker = await outcomes([[event(marker, false, '2026-11-09T17:00:00Z')]], null);
  expect(withoutMarker.last_run.state).toBe('failed');
  expect(withoutMarker.last_handled_outcome).toBeNull();
});

it('ignores outcome events for another node, task or plugin', async () => {
  const record = await outcomes([[event(marker, true, '2026-11-09T17:00:00Z', { node_id: 'other' }),
    event(marker, true, '2026-11-09T17:00:00Z', { command: 'other' }),
    event(marker, true, '2026-11-09T17:00:00Z', { plugin_id: 'other' })]]);
  expect(record.last_run).toBeNull();
  expect(record.last_handled_outcome.state).toBe('unknown');
});

const self = { ip: 'local', hostname: 'local', self: true, online: true };
const peer = { ip: 'peer', hostname: 'peer', online: true, brain_port: 3900 };
const local = { automations: [], coverage: SOURCES.map(source => ({ source, status: 'ok' })) };
const base = { self, nodes: [self, peer], local, mesh: {}, authorization: 'Bearer mesh-fixture',
  peerUrl: (ip, route, port) => `http://${ip}:${port}${route}` };
const metadata = { ok: true, json: async () => ({ plugins: [plugin] }) };

it('uses mesh execution without an HTTP credential and without forwarding filters or task text', async () => {
  const execMeshCommand = vi.fn(async () => ({ success: true, exitCode: 0, stdout: JSON.stringify({ schema_version: 1, nodes: [{ ...local, self: true }] }) }));
  const fetchImpl = vi.fn();
  const value = await meshAutomationInventory('/unused', { ...base, authorization: null, mesh: { execMeshCommand }, fetchImpl, command: 'unsafe' });
  expect(execMeshCommand).toHaveBeenCalledExactlyOnceWith('peer', 'total-recall automations list --local --json', { timeoutMs: 15000 });
  expect(fetchImpl).not.toHaveBeenCalled();
  expect(value.nodes[1].status).toBe('ok');
});

it.each(['unavailable', 'failure', 'timeout', 'invalid', 'oversized', 'multiple-nodes'])('retains partial mesh metadata after %s CLI inventory', async kind => {
  const execPeer = kind === 'unavailable' ? undefined : vi.fn(async () => {
    if (kind === 'timeout') throw Error('timeout');
    return { success: kind !== 'failure', exitCode: kind === 'failure' ? 1 : 0,
      stdout: kind === 'oversized' ? 'x'.repeat(4 * 1024 * 1024 + 1) : kind === 'multiple-nodes'
        ? JSON.stringify({ schema_version: 1, nodes: [{ ...local, self: true }, { ...local, self: false }] }) : 'invalid output' };
  });
  const fetchImpl = vi.fn(async () => metadata);
  const value = await meshAutomationInventory('/unused', { ...base, execPeer, fetchImpl });
  expect(fetchImpl).toHaveBeenCalledExactlyOnceWith('http://peer:3900/api/mesh/plugins/installed', { headers: { Authorization: 'Bearer mesh-fixture' } }, 5000);
  expect(value.nodes[1]).toMatchObject({ status: 'partial', automations: [{ placement_state: 'unknown', last_run: null }] });
  expect(value.nodes[1].coverage.find(item => item.source === 'plugin-tasks').status).toBe('partial');
});

it('never invents peer success when both mesh execution and metadata auth fail', async () => {
  const value = await meshAutomationInventory('/unused', { ...base, execPeer: async () => { throw Error('not reachable'); },
    fetchImpl: async () => ({ ok: false, status: 401 }) });
  expect(value.nodes[1]).toMatchObject({ status: 'unauthorized', automations: [] });
  expect(value.complete).toBe(false);
});

it('does not execute a peer command for offline nodes or local-only inventory', async () => {
  const execPeer = vi.fn();
  const fetchImpl = vi.fn();
  await meshAutomationInventory('/unused', { ...base, nodes: [self, { ...peer, online: false }], execPeer, fetchImpl });
  await meshAutomationInventory('/unused', { ...base, localOnly: true, execPeer, fetchImpl });
  expect(execPeer).not.toHaveBeenCalled();
  expect(fetchImpl).not.toHaveBeenCalled();
});
