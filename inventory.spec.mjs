import { describe, expect, it } from 'vitest';
import { meshAutomationInventory, filterInventory, parseInventoryOutput } from './inventory.mjs';
import { collectLocalAutomations, sourceAdapters, scheduledTasks, recordId, cancelAutomation, SOURCES } from './adapters.mjs';
import { readFileSync } from 'node:fs';
const manifest = JSON.parse(readFileSync(new URL('./plugin.json', import.meta.url), 'utf8'));
const self = { hostname: 'local', ip: '100.64.0.2', self: true, online: true };
const config = { globalAgentDir: '/isolated', getActiveBrains: () => ({ global: { brainDir: '/isolated/brain', layer: 'global' } }) };
const local = { automations: [], coverage: SOURCES.map(source => ({ source, status: 'ok' })) };
const base = { self, nodes: [self], local, mesh: { listEnrichedMeshNodes: () => [self] }, peerUrl: (ip, route, port) => `http://${ip}:${port}${route}`, fetchImpl: async () => { throw Error('unexpected fetch'); }, authorization: 'Bearer fixture' };

it('keeps handled slots separate from execution evidence and preserves disabled state', () => {
  const [record] = scheduledTasks([{ id: 'x', activation: { enabled: false }, tasks: [{ command: 'run', schedule: '* * * * *', last_run: 'slot' }] }], { node_id: 'n' });
  expect(record.state).toBe('disabled'); expect(record.last_handled_slot).toBe('slot'); expect(record.last_run).toBeNull(); expect(record.id).toBe(recordId('n', 'plugin-tasks', 'x:run'));
});

it('retains failed source coverage without erasing successful records', async () => {
  const value = await collectLocalAutomations('/unused', { config, adapters: { 'plugin-tasks': async () => [{ id: 'x' }], 'task-queue': async () => { throw Error('denied'); } } });
  expect(value.automations).toHaveLength(1);
  expect(value.coverage.find(item => item.source === 'task-queue').status).toBe('error');
  expect(value.coverage.find(item => item.source === 'workflows').status).toBe('unsupported');
});

it('retains offline nodes with source coverage, ensures self and never invents peer jobs', async () => {
  const value = await meshAutomationInventory('/unused', { ...base, nodes: [{ hostname: 'offline', ip: '100.64.0.4', online: false }] });
  expect(value.nodes).toHaveLength(2); expect(value.complete).toBe(false);
  expect(value.nodes[1].automations).toEqual([]); expect(value.nodes[1].coverage).toHaveLength(SOURCES.length);
});

it('negotiates full local-only peer inventory and strips remote mutation controls', async () => {
  let request;
  const value = await meshAutomationInventory('/unused', { ...base, nodes: [self, { hostname: 'peer', ip: '100.64.0.1', online: true, brain_port: 3900 }], fetchImpl: async (url, options) => {
    request = { url, options };
    return { ok: true, json: async () => ({ success: true, output: JSON.stringify({ schema_version: 1, nodes: [{ self: true, ...local, automations: [{ id: 'task-queue:123', name: 'Task', source: 'task-queue', actions: [{ command: 'cancel' }] }] }] }) }) };
  } });
  expect(JSON.parse(request.options.body).args).toEqual(['--local', '--json']);
  expect(request.url).toBe('http://100.64.0.1:3900/api/plugins/automations/run');
  expect(value.nodes[1].status).toBe('ok'); expect(value.nodes[1].automations[0].actions).toEqual([]);
});

it.each([401, 403])('reports peer authorization failure %s', async status => {
  const value = await meshAutomationInventory('/unused', { ...base, nodes: [self, { ip: 'peer', online: true }], fetchImpl: async () => ({ status, ok: false }) });
  expect(value.nodes[1].status).toBe('unauthorized');
});

it('uses legacy plugin evidence with explicitly unsupported other sources', async () => {
  let calls = 0;
  const value = await meshAutomationInventory('/unused', { ...base, nodes: [self, { ip: 'peer', online: true }], fetchImpl: async () => ++calls === 1 ? { status: 404 } : { ok: true, json: async () => ({ plugins: [{ id: 'x', tasks: [{ command: 'run', schedule: '* * * * *' }] }] }) } });
  expect(value.nodes[1].status).toBe('partial'); expect(value.nodes[1].automations).toHaveLength(1);
  expect(value.nodes[1].coverage.find(item => item.source === 'task-queue').status).toBe('unsupported');
});

it('rejects malformed peer JSON without success and missing coverage becomes partial', async () => {
  const value = await meshAutomationInventory('/unused', { ...base, nodes: [self, { ip: 'peer', online: true }], fetchImpl: async () => ({ ok: true, json: async () => ({ output: '{' }) }) });
  expect(value.nodes[1].status).toBe('unreachable');
  const missing = await meshAutomationInventory('/unused', { ...base, local: { automations: [], coverage: [] } });
  expect(missing.complete).toBe(false);
});

it('strictly parses bounded output and rejects unknown node filters', () => {
  expect(parseInventoryOutput('log line\n{"schema_version":1,"nodes":[]}\n{"level":"info"}')).toEqual({ schema_version: 1, nodes: [] });
  expect(() => parseInventoryOutput('x'.repeat(4 * 1024 * 1024 + 1))).toThrow();
  expect(() => filterInventory({ nodes: [] }, { node: 'missing' })).toThrow('Unknown node');
});

it('paginates research through its owning API and excludes payloads', async () => {
  const calls = [];
  const adapters = await sourceAdapters({ packageRoot: '/unused', node_id: 'n', brains: [{ layer: 'global', brainDir: '/isolated' }], modules: { 'research-queue': { listQueue: ({ offset }) => { calls.push(offset); return { total: 2, items: [{ id: `r${offset}`, topic: 'Topic', payload: 'secret', status: 'pending' }] }; } } } });
  const records = await adapters['research-queue']();
  expect(calls).toEqual([0, 1]); expect(records).toHaveLength(2); expect(JSON.stringify(records)).not.toContain('secret');
});

it('cancels only an exact current local task via owner and refuses stale or arbitrary ids', async () => {
  let status = 'pending';
  const owner = {
    TASK_CANCELLATION_SUPPORTS_EXPECTED_STATUS: true,
    supportsPendingTaskCancellation: () => true,
    resolveQueueDir: () => '/isolated',
    listTasks: () => [{ slug: 'task', status }],
    getTask: () => ({ slug: 'task', status }),
    async cancelTask(queueDir, slug, args) {
      expect([queueDir, slug, args]).toEqual(['/isolated', 'task', { expectedStatus: 'pending' }]);
      status = 'cancelled';
      return { success: true };
    },
  };
  const options = { config, node_id: 'n', modules: { 'task-envelope': owner } };
  const id = recordId('n', 'task-queue', 'global:task');
  await expect(cancelAutomation('/unused', 'task-queue:unknown', options)).rejects.toThrow('not found');
  expect(status).toBe('pending');
  await expect(cancelAutomation('/unused', id, options)).resolves.toMatchObject({ success: true });
  expect(status).toBe('cancelled');
  status = 'in-progress';
  await expect(cancelAutomation('/unused', id, options)).rejects.toThrow('no longer pending');
  status = 'pending';
  owner.supportsPendingTaskCancellation = () => false;
  await expect(cancelAutomation('/unused', id, options)).rejects.toThrow('cannot safely cancel');
  owner.supportsPendingTaskCancellation = () => true;
  owner.cancelTask = async () => ({ success: true });
  await expect(cancelAutomation('/unused', id, options)).rejects.toThrow('did not confirm');
});

it('offers cancellation only for pending tasks on a ready host', async () => {
  const tasks = {
    TASK_CANCELLATION_SUPPORTS_EXPECTED_STATUS: true,
    supportsPendingTaskCancellation: () => true,
    resolveQueueDir: () => '/isolated',
    listTasks: () => [{ slug: 'pending', status: 'pending' }, { slug: 'claimed', status: 'in-progress' }],
  };
  const adapters = await sourceAdapters({ node_id: 'n', brains: [{ layer: 'global', brainDir: '/isolated' }], modules: { 'task-envelope': tasks } });
  expect((await adapters['task-queue']()).map((task) => task.actions.length)).toEqual([1, 0]);
  tasks.TASK_CANCELLATION_SUPPORTS_EXPECTED_STATUS = false;
  expect((await adapters['task-queue']()).map((task) => task.actions.length)).toEqual([0, 0]);
});

it('lists the dream task with its newest real outcome across local brains', async () => {
  const task = manifest.tasks[0];
  const event = (at, ok, exit_code) => ({ timestamp: at, payload: { kind: 'plugin.task_run', plugin_id: manifest.id, command: task.command, ok, exit_code } });
  const adapters = await sourceAdapters({ node_id: 'local', projectRoot: '/isolated',
    brains: [{ brainDir: '/global' }, { brainDir: '/project' }],
    modules: {
      'plugin-store': { listInstalledPlugins: () => [{ ...manifest, tasks: [{ ...task, last_run: '2026-11-09T03:40' }], activation: { enabled: true } }] },
      'ssss-operation-service': { listVfsEvents: async ({ vaultRoot }) => vaultRoot.startsWith('/global')
        ? [event('2026-11-09T03:42:00Z', false, 7), event('2026-11-07T03:42:00Z', true, 0)]
        : [event('2026-11-08T03:42:00Z', true, 0)] },
    } });
  const [record] = await adapters['plugin-tasks']();
  expect(record).toMatchObject({ node_id: 'local', plugin_id: 'automations', command: 'dream --all-brains', placement: 'per-node',
    schedule: '40 3 * * *', last_handled_slot: '2026-11-09T03:40', last_run: { at: '2026-11-09T03:42:00Z', state: 'failed', exit_code: 7 } });
});

it('keeps dream outcomes separate for each mesh node', async () => {
  const records = scheduledTasks([manifest], { node_id: self.ip });
  records[0].last_run = { at: '2026-11-09T03:42:00Z', state: 'success', exit_code: 0 };
  const remote = { ...records[0], last_run: { at: '2026-11-09T03:41:00Z', state: 'failed', exit_code: 9 } };
  const value = await meshAutomationInventory('/unused', { ...base, local: { ...local, automations: records },
    nodes: [self, { hostname: 'peer', ip: '100.64.0.1', online: true }],
    fetchImpl: async () => ({ ok: true, json: async () => ({ success: true, output: JSON.stringify({ schema_version: 1,
      nodes: [{ self: true, ...local, automations: [remote] }] }) }) }),
  });
  expect(value.nodes.map(node => ({ node_id: node.node_id, outcome: node.automations[0].last_run.state }))).toEqual([
    { node_id: self.ip, outcome: 'success' }, { node_id: '100.64.0.1', outcome: 'failed' },
  ]);
});
