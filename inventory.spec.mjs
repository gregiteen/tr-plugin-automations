import { describe, expect, it } from 'vitest';
import { meshAutomationInventory, filterInventory, parseInventoryOutput } from './inventory.mjs';
import { boundedCommand, collectLocalAutomations, sourceAdapters, scheduledTasks, recordId, cancelAutomation, pruneQueues, operatingSystem, SOURCES } from './adapters.mjs';
import { readFileSync, mkdtempSync, writeFileSync, rmSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
const manifest = JSON.parse(readFileSync(new URL('./plugin.json', import.meta.url), 'utf8'));
const self = { hostname: 'local', ip: '100.64.0.2', self: true, online: true };
const config = { globalAgentDir: '/isolated', getActiveBrains: () => ({ global: { brainDir: '/isolated/brain', layer: 'global' } }) };
const local = { automations: [], coverage: SOURCES.map(source => ({ source, status: 'ok' })) };
const base = { self, nodes: [self], local, mesh: { listEnrichedMeshNodes: () => [self] }, peerUrl: (ip, route, port) => `http://${ip}:${port}${route}`, fetchImpl: async () => { throw Error('unexpected fetch'); }, authorization: 'Bearer fixture' };

it('waits for the Mesh observation before identifying a selected local or peer node', async () => {
  let observed = false;
  const peer = { hostname: 'cloud.mesh.test', ip: '100.64.0.1', online: true };
  const mesh = {
    ensureMeshStatus: async () => { observed = true; return {}; },
    getMeshSelf: () => observed ? self : null,
    listEnrichedMeshNodes: () => [self, { ...peer, online: observed }, { ip: 'other', online: true }],
  };
  const collected = [];
  const value = await meshAutomationInventory('/unused', {
    mesh, local, node: peer.hostname, source: 'daemon', execPeer: async target => {
      collected.push(target);
      return { success: true, exitCode: 0, stdout: JSON.stringify({ schema_version: 1, nodes: [{ ...local, self: true }] }) };
    },
  });
  expect(value.nodes).toHaveLength(1);
  expect(value.nodes[0]).toMatchObject({ online: true, node_id: peer.ip, self: false });
  expect(collected).toEqual([peer.ip]);
});

it('does not wait for schedules on an older peer and exposes the source-scoped read separately', async () => {
  const peer = { hostname: 'old-peer', ip: '100.64.0.3', online: true };
  const calls = [];
  const options = {
    ...base, nodes: [self, peer], node: peer.ip,
    async execPeer(_, command, { timeoutMs }) {
      calls.push({ command, timeoutMs });
      if (command.includes(' automations activity ') || command.includes(' meta-harness ')) {
        return { success: false, exitCode: 1 };
      }
      const source = command.match(/--source (\S+)$/)?.[1];
      const rows = source === 'plugin-tasks' ? [{ id: 'plugin-task', name: 'Refresh', source }] : [];
      return { success: true, exitCode: 0, stdout: JSON.stringify({ schema_version: 1, nodes: [{
        self: true, automations: rows, coverage: [{ source, status: 'ok' }],
      }] }) };
    },
  };
  const activity = await meshAutomationInventory('/unused', { ...options, activity: true });
  expect(activity.nodes[0].coverage).toContainEqual(expect.objectContaining({ source: 'plugin-tasks', status: 'partial' }));
  expect(calls.some(call => call.command.endsWith('--source plugin-tasks'))).toBe(false);
  expect(calls.every(call => call.timeoutMs > 0 && call.timeoutMs <= 6500)).toBe(true);
  calls.length = 0;
  const response = await meshAutomationInventory('/unused', { ...options, source: 'plugin-tasks' });
  expect(response.nodes[0]).toMatchObject({ node_id: peer.ip, online: true, automations: [{ id: 'plugin-task' }] });
  expect(response.nodes[0].coverage).toContainEqual({ source: 'plugin-tasks', status: 'ok' });
  expect(calls.filter(call => call.command.includes(' automations list ')).every(call => call.command.includes(' --source '))).toBe(true);
  expect(calls).toEqual([{ command: 'total-recall automations list --local --json --source plugin-tasks', timeoutMs: 15000 }]);
});

it('deduplicates managed lifecycle and processes and uses the terminal receipt over a starting snapshot', async () => {
  const plugin = { manifest: { runtime: { modules: { 'process-manager': 'process', 'background-dispatch': 'jobs' } },
    cli: { subcommands: [{ name: 'usage-queue', effect: 'read' }] } } };
  const sources = {
    'process-manager': { listAgents: () => [{ id: 'same', status: 'starting' }, { id: 'legacy', status: 'completed' }] },
    'background-dispatch': {
      activeSessions: () => ({ ok: true, sessions: [{ job: 'same', status: 'starting' }, { job: 'worker', operation: 'usage-retry', status: 'running' }] }),
      exactJob: id => id === 'same' ? { result: { ok: false, error: 'Terminal receipt' } } : { result: null },
      recentJobs: () => [],
      redactSecrets: value => value,
    },
  };
  const result = await collectLocalAutomations('/unused', { config, source: 'agent-platforms', modules: {
    'plugin-loader': { getPlugin: () => plugin },
    'plugin-state': { pluginActivation: () => ({ enabled: true }) },
    'plugin-runtime': { loadPluginModule: async (_owner, name) => sources[name] },
    'plugin-runner': { runPluginCommand: async () => ({ ok: true, stdout: JSON.stringify({ ok: true, jobs: [{ id: 'parent', status: 'running' }] }) }) },
  } });
  expect(result.automations.map(row => [row.owner_ref?.job, row.state, row.owner_ref?.role])).toEqual([
    ['same', 'failed', 'worker'], [undefined, 'completed', undefined],
    ['worker', 'running', 'retry-worker'], ['parent', 'queued', 'retry-parent'],
  ]);
  expect(result.coverage[0].status).toBe('partial');
});

it.each([false, true])('settles OS collection before the plugin scan (OS failure: %s)', async fail => {
  const events = [];
  const result = await collectLocalAutomations('/unused', {
    config,
    adapters: {
      'operating-system': async () => {
        events.push('OS started');
        await Promise.resolve();
        events.push('OS settled');
        if (fail) throw new Error('OS unavailable');
        return [{ id: 'timer' }];
      },
      'plugin-tasks': async () => { events.push('plugin scan'); return [{ id: 'plugin task' }]; },
    },
  });
  expect(events).toEqual(['OS started', 'OS settled', 'plugin scan']);
  expect(result.automations).toContainEqual({ id: 'plugin task' });
  expect(result.coverage.find(row => row.source === 'operating-system')?.status).toBe(fail ? 'error' : 'ok');
});

it('reports a scheduler command deadline as an error', async () => {
  await expect(boundedCommand(process.execPath, ['-e', 'setTimeout(() => {}, 10_000)'], { timeout: 30 }))
    .rejects.toMatchObject({ code: 'ETIMEDOUT' });
});

it.each([
  [{}, ['--user', '--machine=@.host']],
  [{ XDG_RUNTIME_DIR: '/existing/user/runtime' }, ['--user']],
])('reads user timers in Linux with session environment %j', async (env, expectedScope) => {
  const userCalls = [];
  const result = await operatingSystem({
    env, node_id: 'linux', platform: 'linux',
    runCommand: async (file, argv) => {
      if (file !== 'systemctl' || !argv.includes('--user')) return '';
      userCalls.push(argv.slice(0, expectedScope.length));
      return argv.includes('list-unit-files') ? 'cleanup.timer enabled enabled' : 'cleanup.timer loaded active waiting';
    },
  });
  expect(userCalls).toEqual([expectedScope, expectedScope]);
  expect(result).toMatchObject({ status: 'ok', records: [{ origin: 'systemd:user:cleanup.timer', state: 'active' }] });
});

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

it('queries only the requested source on each node and keeps scoped offline coverage', async () => {
  const peer = { hostname: 'peer', ip: '100.64.0.1', online: true };
  const offline = { hostname: 'offline', ip: '100.64.0.3', online: false };
  const source = 'task-queue';
  const calls = [];
  const value = await meshAutomationInventory('/unused', {
    ...base, local: null, source, config, nodes: [self, peer, offline],
    adapters: {
      'operating-system': async () => { calls.push('unrelated'); return []; },
      [source]: async () => [{ id: 'local-queue', source, name: 'Local task' }],
    },
    execPeer: async (node, command) => {
      calls.push([node, command]);
      const automations = [{ id: 'peer-queue', source, name: 'Peer task' },
        { id: 'peer-os', source: 'operating-system', name: 'Peer timer' }];
      return { success: true, exitCode: 0, stdout: JSON.stringify({ schema_version: 1, nodes: [{ ...local, self: true, automations }] }) };
    },
  });
  expect(calls).toEqual([[peer.ip, 'total-recall automations list --local --json --source task-queue']]);
  expect(value.nodes.map(node => node.automations.map(record => record.id))).toEqual([['local-queue'], ['peer-queue'], []]);
  expect(value.nodes.map(node => node.coverage.map(({ source, status }) => [source, status])))
    .toEqual([[[source, 'ok']], [[source, 'ok']], [[source, 'offline']]]);
  await expect(meshAutomationInventory('/unused', { ...base, source: 'task-queue; unexpected' })).rejects.toThrow('Unknown source');
});

it('settles authenticated peer streams before scanning local plugin events', async () => {
  const peer = { hostname: 'peer', ip: '100.64.0.1', online: true };
  const calls = [];
  const value = await meshAutomationInventory('/unused', {
    ...base, local: null, source: 'plugin-tasks', config, nodes: [self, peer],
    adapters: { 'plugin-tasks': async () => { calls.push('local scan'); return []; } },
    execPeer: async () => {
      await new Promise(resolve => setImmediate(resolve));
      calls.push('peer settled');
      return { success: true, exitCode: 0, stdout: JSON.stringify({ schema_version: 1, nodes: [{ ...local, self: true }] }) };
    },
  });
  expect(calls).toEqual(['peer settled', 'local scan']);
  expect(value.nodes.map(node => [node.hostname, node.status])).toEqual([['local', 'ok'], ['peer', 'ok']]);
});

it('projects only locally owned MetaHarness process status and timing', async () => {
  const processManager = { listAgents: () => [
    { id: 'agent-live', harness: 'codex', status: 'running', startedAt: '2026-11-30T20:00:00Z', task: 'private prompt', cwd: '/private' },
    { id: 'agent-done', harness: 'claude', status: 'failed', endedAt: '2026-11-30T21:00:00Z', exitCode: 1, result: 'private output' },
    { id: 'agent-mirror', harness: 'codex', status: 'completed', remote: true },
  ] };
  const plugin = { manifest: { runtime: { modules: { 'process-manager': 'owner.mjs' } } } };
  const result = await collectLocalAutomations('/unused', {
    config, source: 'agent-platforms',
    modules: {
      'plugin-loader': { getPlugin: () => plugin },
      'plugin-state': { pluginActivation: () => ({ enabled: true }) },
      'plugin-runtime': { loadPluginModule: async (id, module, options) => {
        expect([id, module, options.activeRequired]).toEqual(['meta-harness', 'process-manager', true]);
        return processManager;
      } },
    },
  });
  expect(result.coverage).toMatchObject([{ source: 'agent-platforms', status: 'partial' }]);
  expect(result.automations).toMatchObject([
    { harness: 'codex', state: 'running', started_at: '2026-11-30T20:00:00.000Z', last_run: null },
    { harness: 'claude', state: 'failed', last_run: { at: '2026-11-30T21:00:00.000Z', state: 'failed', exit_code: 1 } },
  ]);
  expect(JSON.stringify(result)).not.toContain('private');
});

it('reads declared schedules and real historical outcomes without hashing the installed plugin catalog', async () => {
  const manifest = { name: 'Fixture', tasks: [{ command: 'backup', schedule: '0 19 * * *', placement: 'selected-node' }] };
  const calls = [];
  const plugin = { id: 'fixture', valid: true, manifest };
  const ctx = { node_id: 'n', projectRoot: '/fixture', home: '/fixture', brains: [{ brainDir: '/fixture/global' }],
    modules: {
      'plugin-loader': { discoverPlugins: () => [plugin] },
      'plugin-state': { pluginActivation: () => ({ enabled: true }) },
      'plugin-store': {
        listInstalledPlugins: () => { throw new Error('Full plugin hashing is not required for schedule inventory'); },
        readPluginRecord: value => {
          calls.push(value.id);
          return { task_nodes: { backup: 'n' }, task_runs: { backup: '2026-12-15T19:00' } };
        },
      },
      'ssss-operation-service': { listVfsEvents: async () => [{
        timestamp: '2026-12-15T19:01:00Z',
        payload: { kind: 'plugin.task_run', plugin_id: 'fixture', command: 'backup', slot: '2026-12-15T19:00', ok: false, exit_code: 1 }
      }] },
    },
  };
  const [row] = await (await sourceAdapters(ctx))['plugin-tasks']();
  expect(calls).toEqual(['fixture']);
  expect(row).toMatchObject({ placement_state: 'selected', selected_node: 'n', enabled: true,
    last_handled_slot: '2026-12-15T19:00', last_run: { state: 'failed', exit_code: 1 },
    last_handled_outcome: { state: 'failed', exit_code: 1 } });
});

it('shows only the requested failed receipt and prefers newer evidence across brains', async () => {
  const receiptId = recordId('n', 'plugin-tasks', 'example:refresh');
  const event = (command, timestamp, output_tail) => ({
    timestamp,
    content: JSON.stringify({ kind: 'plugin.task_run', plugin_id: 'example', command,
      ok: false, exit_code: 1, timed_out: false, duration_ms: 500, output_tail }),
  });
  const options = {
    node_id: 'n',
    projectRoot: '/fixture',
    home: '/fixture',
    brains: [{ brainDir: '/fixture/global' }, { brainDir: '/fixture/project' }],
    modules: {
      'plugin-loader': { discoverPlugins: () => [{ id: 'example', valid: true, manifest: { name: 'Example', tasks: [{ command: 'refresh' }, { command: 'watch' }] } }] },
      'plugin-state': { pluginActivation: () => ({ enabled: true }) },
      'plugin-store': { readPluginRecord: () => ({}) },
      'ssss-operation-service': {
        listVfsEvents: ({ vaultRoot }) => vaultRoot.includes('global')
          ? [event('refresh', '2026-11-09T19:00:00Z', 'Generator failed\nAuthorization: fake'),
            event('watch', '2026-11-09T19:01:00Z', 'Other failure')]
          : [event('refresh', '2026-11-08T19:00:00Z', 'Old failure')],
      },
    },
  };
  const read = async ctx => (await sourceAdapters(ctx))['plugin-tasks']();
  const [refresh, watch] = await read({ ...options, receiptId });
  expect(refresh.last_run).toMatchObject({
    at: '2026-11-09T19:00:00Z', state: 'failed', exit_code: 1,
    receipt: { timed_out: false, duration_ms: 500, output_tail: 'Generator failed\n[credential diagnostic omitted]' },
  });
  expect(watch.last_run).not.toHaveProperty('receipt');
  expect((await read(options))[0].last_run).not.toHaveProperty('receipt');
});

it('retains offline nodes with source coverage, ensures self and never invents peer jobs', async () => {
  const value = await meshAutomationInventory('/unused', { ...base, nodes: [{ hostname: 'offline', ip: '100.64.0.4', online: false }] });
  expect(value.nodes).toHaveLength(2); expect(value.complete).toBe(false);
  expect(value.nodes[1].automations).toEqual([]); expect(value.nodes[1].coverage).toHaveLength(SOURCES.length);
});

it('negotiates full local-only peer inventory and strips remote mutation controls', async () => {
  let request;
  const value = await meshAutomationInventory('/unused', { ...base, nodes: [self, { hostname: 'peer', ip: '100.64.0.1', online: true, brain_port: 3900 }], execPeer: async (target, command, options) => {
    request = { target, command, options };
    return { success: true, exitCode: 0, stdout: JSON.stringify({ schema_version: 1, nodes: [{ self: true, ...local, automations: [{ id: 'task-queue:123', name: 'Task', source: 'task-queue', actions: [{ command: 'cancel' }] }] }] }) };
  } });
  expect(request).toEqual({ target: '100.64.0.1', command: 'total-recall automations list --local --json', options: { timeoutMs: 15000 } });
  expect(value.nodes[1].status).toBe('ok'); expect(value.nodes[1].automations[0].actions).toEqual([]);
});

it.each([401, 403])('reports peer authorization failure %s', async status => {
  const value = await meshAutomationInventory('/unused', { ...base, nodes: [self, { ip: 'peer', online: true }], fetchImpl: async () => ({ status, ok: false }) });
  expect(value.nodes[1].status).toBe('unauthorized');
});

it('uses legacy plugin evidence with explicitly unsupported other sources', async () => {
  const value = await meshAutomationInventory('/unused', { ...base, nodes: [self, { ip: 'peer', online: true }], fetchImpl: async () => ({ ok: true, json: async () => ({ plugins: [{ id: 'x', tasks: [{ command: 'run', schedule: '* * * * *' }] }] }) }) });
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

it('reports retired research as disabled only on a verified new Core with no module', async () => {
  const packageRoot = mkdtempSync(path.join(os.tmpdir(), 'tr-retired-research-'));
  try {
    const p = path.join(packageRoot, 'package.json');
    writeFileSync(p, JSON.stringify({name:'total-recall-brain',version:'3.52.25'}));
    const read = async () => (await sourceAdapters({packageRoot, brains:[]}))['research-queue']();
    expect(await read()).toMatchObject({status:'disabled',records:[]});
    writeFileSync(p, JSON.stringify({name:'total-recall-brain',version:'3.52.20'}));
    await expect(read()).rejects.toThrow();
    writeFileSync(p, JSON.stringify({name:'unrelated',version:'3.52.25'}));
    await expect(read()).rejects.toThrow();
  } finally { rmSync(packageRoot,{recursive:true,force:true}); }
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
      expect([queueDir, slug, args]).toEqual(['/isolated', 'task', { expectedStatus: 'pending', reason: 'Task cancelled by automations cancel' }]);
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
    home: '/isolated', brains: [{ brainDir: '/global' }, { brainDir: '/project' }],
    modules: {
      'plugin-loader': { discoverPlugins: () => [{ id: manifest.id, valid: true, manifest }] },
      'plugin-state': { pluginActivation: () => ({ enabled: true }) },
      'plugin-store': { readPluginRecord: () => ({ task_runs: { [task.command]: '2026-11-09T03:40' } }) },
      'ssss-operation-service': { listVfsEvents: async ({ vaultRoot }) => vaultRoot.startsWith('/global')
        ? [event('2026-11-09T03:42:00Z', false, 7), event('2026-11-07T03:42:00Z', true, 0)]
        : [event('2026-11-08T03:42:00Z', true, 0)] },
    } });
  const [record] = await adapters['plugin-tasks']();
  expect(record).toMatchObject({ node_id: 'local', plugin_id: 'automations', command: 'dream --all-brains --scheduled', placement: 'per-node',
    schedule: '0 3 * * 0', last_handled_slot: '2026-11-09T03:40', last_run: { at: '2026-11-09T03:42:00Z', state: 'failed', exit_code: 7 } });
});

it('keeps dream outcomes separate for each mesh node', async () => {
  const records = scheduledTasks([manifest], { node_id: self.ip });
  records[0].last_run = { at: '2026-11-09T03:42:00Z', state: 'success', exit_code: 0 };
  const remote = { ...records[0], last_run: { at: '2026-11-09T03:41:00Z', state: 'failed', exit_code: 9 } };
  const value = await meshAutomationInventory('/unused', { ...base, local: { ...local, automations: records },
    nodes: [self, { hostname: 'peer', ip: '100.64.0.1', online: true }],
    execPeer: async () => ({ success: true, exitCode: 0, stdout: JSON.stringify({ schema_version: 1,
      nodes: [{ self: true, ...local, automations: [remote] }] }) }),
  });
  expect(value.nodes.map(node => ({ node_id: node.node_id, outcome: node.automations[0].last_run.state }))).toEqual([
    { node_id: self.ip, outcome: 'success' }, { node_id: '100.64.0.1', outcome: 'failed' },
  ]);
});

it('allows queue previews on older Core but refuses cancellation without the archive contract', async () => {
  const calls = [];
  const hygiene = { pruneQueue: async (dir, opts) => {
    calls.push({ dir, ...opts });
    return { applied: opts.apply, failures: [] };
  } };
  const options = { config, modules: {
    'task-envelope': { resolveQueueDir: dir => dir + '/scheduler/queue' },
    'queue-hygiene': hygiene,
  } };
  expect(await pruneQueues('/unused', options)).toMatchObject({ ok: true, applied: false });
  expect(await pruneQueues('/unused', { ...options, apply: true })).toMatchObject({ ok: false, applied: false });
  expect(calls).toEqual([{ dir: '/isolated/brain/scheduler/queue', apply: false }]);
  hygiene.QUEUE_HYGIENE_AUDIT_OWNER = 'lesson-staleness';
  expect(await pruneQueues('/unused', { ...options, apply: true })).toMatchObject({ ok: true, applied: true });
  expect(calls[1]).toEqual({ dir: '/isolated/brain/scheduler/queue', apply: true });
});
