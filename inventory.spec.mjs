import { describe, expect, it } from 'vitest';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { meshAutomationInventory, scheduledTasks } from './inventory.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../total-recall');
const nodes = [
  { hostname: 'this-node', ip: '100.64.0.6', self: true, online: true },
  { hostname: 'remote', ip: '100.64.0.1', brain_port: 3900, online: true },
  { hostname: 'offline', ip: '100.64.0.3', online: false },
];

describe('user automation plugin inventory', () => {
  it('turns installed plugin tasks into user automation records', () => {
    expect(scheduledTasks([{ id: 'example', name: 'Example', valid: true, tasks: [{ command: 'refresh', intent: 'Refresh', schedule: '0 6 * * *', last_run: '2026-10-02T06:00' }] }])).toEqual([
      { plugin_id: 'example', plugin_name: 'Example', command: 'refresh', intent: 'Refresh', schedule: '0 6 * * *', placement: 'per-node', last_handled_slot: '2026-10-02T06:00', valid: true },
    ]);
  });

  it('shows local, peer, and offline nodes without invented peer tasks', async () => {
    const requested = [];
    const result = await meshAutomationInventory(root, {
      nodes, local: [], meshAvailable: true, authorization: 'Bearer test',
      pluginStore: { listInstalledPlugins: () => [] },
      mesh: { listEnrichedMeshNodes: () => nodes, isMeshAvailable: () => true },
      meshAuth: { getMeshSyncAuthorization: async () => 'Bearer test' },
      pluginPeers: { meshPeerUrl: (ip, path, port = 3900) => `http://${ip}:${port}${path}` },
      throttledFetch: async () => {},
      fetchImpl: async (url) => {
        requested.push(url);
        return { ok: true, json: async () => ({ plugins: [{ id: 'peer', name: 'Peer', valid: true, tasks: [{ command: 'run', schedule: '0 7 * * *' }] }] }) };
      },
    });

    expect(result.nodes.map((node) => node.status)).toEqual(['ok', 'ok', 'offline']);
    expect(result.nodes[1].automations[0].plugin_id).toBe('peer');
    expect(result.nodes[2].automations).toEqual([]);
    expect(requested).toEqual(['http://100.64.0.1:3900/api/mesh/plugins/installed']);
  });
});
