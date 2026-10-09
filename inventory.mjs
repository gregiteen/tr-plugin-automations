import path from 'node:path';
import { pathToFileURL } from 'node:url';

const importCore = (root, relativePath) => import(pathToFileURL(path.join(root, relativePath)).href);

export function scheduledTasks(plugins = []) {
  return plugins.flatMap((plugin) => (plugin.tasks || []).map((task) => ({
    plugin_id: plugin.id,
    plugin_name: plugin.name,
    command: task.command,
    intent: task.intent,
    schedule: task.schedule,
    placement: task.placement || 'per-node',
    last_handled_slot: task.last_run || null,
    valid: plugin.valid,
  })));
}

/** Inventory composition belongs to this plugin. Core supplies mesh and plugin metadata only. */
export async function meshAutomationInventory(packageRoot, deps = {}) {
  const storeMod = deps.pluginStore || await importCore(packageRoot, 'src/core/plugin-store.mjs');
  const meshMod = deps.mesh || await importCore(packageRoot, 'src/core/mesh.mjs');
  const authMod = deps.meshAuth || await importCore(packageRoot, 'src/core/mesh-auth.mjs');
  const peersMod = deps.pluginPeers || await importCore(packageRoot, 'src/core/plugin-peers.mjs');
  const fetchMod = deps.throttledFetch || await importCore(packageRoot, 'src/core/throttled-fetch.mjs');

  const { listInstalledPlugins } = storeMod;
  const { listEnrichedMeshNodes, isMeshAvailable } = meshMod;
  const { getMeshSyncAuthorization } = authMod;
  const { meshPeerUrl } = peersMod;
  const { throttledFetch } = fetchMod;
  const nodes = deps.nodes ?? listEnrichedMeshNodes();
  const local = deps.local ?? scheduledTasks(listInstalledPlugins(process.cwd()));
  const meshAvailable = deps.meshAvailable ?? isMeshAvailable();
  let authorization = deps.authorization;
  if (authorization === undefined) {
    try { authorization = await getMeshSyncAuthorization(); } catch { authorization = null; }
  }
  const fetchImpl = deps.fetchImpl || throttledFetch;
  const records = await Promise.all(nodes.map(async (node) => {
    const base = { hostname: node.hostname, ip: node.ip, online: Boolean(node.online || node.self), automations: [] };
    if (node.self) return { ...base, status: 'ok', automations: local };
    if (!meshAvailable) return { ...base, status: 'mesh_unavailable' };
    if (!node.online) return { ...base, status: 'offline' };
    if (!authorization) return { ...base, status: 'not_configured' };
    try {
      const port = node.brain_port || Number(process.env.TR_SERVER_PORT || process.env.PORT || 3000);
      const response = await fetchImpl(meshPeerUrl(node.ip, '/api/mesh/plugins/installed', port), { headers: { Authorization: authorization } }, 5_000);
      if (response.status === 404) return { ...base, status: 'unsupported' };
      if (!response.ok) return { ...base, status: 'error', error: `HTTP ${response.status}` };
      const data = await response.json();
      if (!Array.isArray(data?.plugins)) return { ...base, status: 'error', error: 'Invalid peer response' };
      return { ...base, status: 'ok', automations: scheduledTasks(data.plugins) };
    } catch (error) {
      return { ...base, status: 'unreachable', error: error.message || String(error) };
    }
  }));
  return { checked_at: new Date().toISOString(), nodes: records };
}
