# COMPOSED_COMMAND_AUTOMATIONS — Audit

> **Project Prefix**: `COMPOSED_COMMAND_AUTOMATIONS`
> **Kanban State**: 🏗️ In Progress
> **Author**: Codex
> **Date**: 2026-11-29

> **Audit Status**: Complete
> **Audited commit**: f19db8a62ff727d178d694cf3152b1cb254bbbeb (current working tree)

## December 5 composed automation failures — calendar briefings and Logic backup

Mac mini calendar binding `binding-99c811deb126f8102108` exited 1 at the 18:35 Mountain slot with only `Composed command exited with code 1`. Its 19:00 slot succeeded. Logic backup binding `binding-24715954b7e764847398` failed Drive verification on December 4 and exited 1 with `Unexpected end of JSON input` at the December 5 19:00 slot. Neither failure receipt establishes a verified backup.

The live responder blocked both composed bindings and ordinary manifest tasks with `The alert origin could not be bound to the claimed repair source`. The Mini checkout's `scheduler.mjs` awaits alert delivery before it publishes `task_incidents` and `task_outcomes` to the plugin record. Operator Alerts reads those records during delivery. Its current scheduled declaration lookup also inspects manifest tasks only, which excludes dynamic composed-command bindings.

## Scope and observations

Automations' existing CLI (`cli.mjs`) inventories tasks and places selected manifest tasks. The scheduler (`scheduler.mjs`) provides cron matching, a handled slot, bounded execution, receipts and failure alerts. The composed-commands adapter (`adapters.mjs`) renders every command as a manual definition. Composable CLI has its own registered source, risk and digest and already dispatches commands in their repository scope. Host scope resolution and CLI child execution were inspected through the local owner sources. The repository already contained unrelated documentation, dependency and generated-wiki edits.

| Finding | Evidence | Priority and disposition |
| --- | --- | --- |
| C-01 | Automations exposes no project command scheduler operation. | P1, add schedule and unschedule within the existing plugin. |
| C-02 | Existing daemon discovers manifest tasks and records real runs. | P1, reuse this runner for local command bindings. |
| C-03 | A reusable command needs its approved scope and risk at execution. Neither declaring a schedule nor command discovery proves a run. | P1, verify provenance before running and expose the normal receipt. |
| C-04 | `npm test` reported 111 passed and one real scheduler fixture timeout. An isolated rerun timed out at 30 seconds in the host activation path. | P1, keep scheduler activation coverage on the real plugin record without unrelated surface compilation. |

## State and release boundaries

Bindings are node-local configuration and must contain no credentials. Execution stays on the workspace node because local authored commands and source files live there. Retain the existing host's manifest-task behavior and VFS run events. Local integration validation precedes any shared install or release. No cloud deployment is needed for this local workspace.

## Jobs market brief incident

The December 1 08:30 local receipt for `plugin-tasks:287dfcdae91edbce5900` failed before launch with “No registered Composable CLI command named jobs-market-brief in this workspace.” Running the binding by ID from the daemon's home directory reproduces it. Direct lookup from the workspace succeeds, then fails when given Automations' global `TR_PLUGIN_STATE_DIR`. Composable CLI applies the inherited path to its store. The separate 21:46 on-demand failure reached the child and lost its stderr. Subsequent on-demand runs exited 0. The original child error text is unavailable.

At 21:59:35Z the released runner reproduced a child failure and captured `[runner] killed after 30000 ms` from the nested `mesh ssh cloud` call. Mesh grants that operation an unbounded session at a terminal and the 30-second plugin default when Automations captures output. The Jobs workstation wrapper already uses `mesh exec` for scripted cloud commands.
