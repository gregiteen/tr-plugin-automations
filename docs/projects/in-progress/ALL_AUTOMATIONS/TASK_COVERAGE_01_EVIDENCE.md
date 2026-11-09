# TASK-COVERAGE-01 — read-only diagnostics

Observed on 2026-11-09 at 20:43–20:48 UTC. Agent: Codex through Metaharness. All remote commands used `total-recall mesh exec`. No remote writes, service changes, upgrades or task runs were requested.

## Commands and limits

For nodes `100.64.0.1` and `100.64.0.6`, read `total-recall --version`, `total-recall daemon status` and `total-recall plugin list --json`. The new `total-recall automations list --local --source plugin-tasks --json` command fails with `Unknown command: automations`. The installed prior command, `total-recall user-automations list --local --source plugin-tasks --json`, succeeds on both nodes. That historical command is evidence of version drift. It is not a new namespace alias in this checkout.

Read logs with `total-recall daemon logs --lines 80` on cloud and `--lines 30` on MacBook. Cloud returns `-- No entries --`. MacBook returns October 30 logs.

| Node | Core | Observed daemon state | Limit |
|---|---|---|---|
| Cloud, 100.64.0.1 | 3.43.3 | PID 2194546 running from /root/total-recall/src/core/daemon-loop.mjs | total-recall-daemon.service is absent. Managed log has no entries. A PID does not prove that the current plugin scheduler runs. |
| MacBook, 100.64.0.6 | 3.44.0 | not-started | Last log shows SIGTERM at 2026-10-30T09:53:43.212Z. |

Cloud also reports `ENOSPC: System limit for number of file watchers reached` during a CLI probe. MacBook logs report `EMFILE: too many open files, watch` after shutdown. Older MacBook log entries report a GitHub token missing `read:org` scope and ECONNREFUSED from the cloud secrets endpoint. These are observations outside this checkout item. They remain unchanged.

## Task evidence

Handled markers use each node's local minute-slot format. Outcome times are UTC. Do not compare them as if they used the same time zone. A dash means the installed collector returned null. Remote selection records were not exposed by that collector. Do not infer unplaced tasks from its missing selection fields.

| Cloud task | Placement | Handled marker | Latest observed outcome |
|---|---|---|---|
| Metaharness maintenance | selected-node | — | — |
| Metaharness maintenance --models | selected-node | — | — |
| creative-search health | per-node | 2026-10-23T23:00 | failed, 2026-10-23T02:30:43.816Z, exit 1 |
| dsh status | per-node | 2026-10-23T23:15 | failed, 2026-10-23T02:30:44.721Z, exit 1 |
| hermes status | selected-node | — | — |
| mesh server update --if-provisioned | per-node | 2026-11-09T04:17 | failed, 2026-11-09T04:17:43.678Z, exit 1 |
| openwiki watch | per-node | — | — |
| openwiki auto-refresh | per-node | — | — |
| skill-manager optimize | selected-node | — | — |
| system-monitor sample | per-node | 2026-10-23T23:15 | success, 2026-10-23T02:30:45.020Z, exit 0 |

| MacBook task | Placement | Handled marker | Latest observed outcome |
|---|---|---|---|
| cli-agents maintenance | selected-node | — | — |
| creative-search health | per-node | 2026-10-30T03:30 | success, 2026-10-30T09:30:36.156Z, exit 0 |
| dsh status | per-node | 2026-10-30T03:45 | failed, 2026-10-30T09:45:32.118Z, exit 1 |
| hermes status | selected-node | — | — |
| mesh server update --if-provisioned | per-node | 2026-10-29T04:17 | failed, 2026-10-29T10:36:48.406Z, exit 1 |
| Metaharness maintenance | selected-node | — | — |
| Metaharness maintenance --models | selected-node | — | — |
| openwiki watch | per-node | — | — |
| openwiki auto-refresh | per-node | — | — |
| skill-manager optimize | selected-node | — | — |
| system-monitor sample | per-node | 2026-10-30T03:45 | success, 2026-10-30T09:45:32.217Z, exit 0 |
| system-monitor cleanup --auto --json | per-node | — | — |

The MacBook log confirms the dsh failure and system-monitor success at 09:45 UTC on October 30. Both nodes lack proof of current execution for every task. Hermes placement and fleet execution proof remain open.

## Peer HTTP 401

The local installed `total-recall automations list --source plugin-tasks --json` returns `unauthorized`, `HTTP 401` for both nodes. Source review identifies the credential mismatch in this plugin:

- `inventory.mjs` obtains `getMeshSyncAuthorization` and sends it to `/api/plugins/automations/run`.
- Core `src/server/routes/plugins.mjs` protects that route with auth's `requireAuth`.
- Auth `src/server-auth.mjs` accepts a PAT or dashboard session. A mesh-sync token is neither.
- Mesh `src/server/routes/plugins-mesh.mjs` protects `/api/mesh/plugins/installed` with `requireMeshSyncAuth`. It exposes no mesh-authenticated command-run route.
- Mesh `src/core/mesh.mjs` exports `execMeshCommand(target, command, { timeoutMs })`. It resolves recorded node access and returns `success`, `exitCode`, `stdout` and `stderr`.

The checkout repair uses that existing mesh transport for the fixed local inventory command. It keeps the mesh-authenticated metadata route as a partial fallback. It changes no auth policy. The repair is verified with fixtures. It has not been installed or deployed on remote nodes.
