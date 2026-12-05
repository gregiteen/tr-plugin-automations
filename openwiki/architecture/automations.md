---
type: architecture
title: Automations Architecture
description: Automation sources, inventory composition across mesh nodes, record states and the commands that read or change them.
tags: [automation, inventory, mesh, sources, plugin-integration]
---

# Automations Architecture

The Automations plugin (`plugin.json` id `automations`, version 1.4.9) does two things: it runs scheduled plugin tasks from the daemon ([Scheduler](scheduler.md)) and it reports every automation source on every mesh node through `total-recall automations`. Declarations, runner availability and observed outcomes stay separate; an unsupported or failed source is reported as such, never as an empty success ([cli.mjs](../../cli.mjs) help text).

## Commands

Defined in [cli.mjs](../../cli.mjs) and declared in [plugin.json](../../plugin.json):

| Command | Effect | Notes |
| --- | --- | --- |
| `list`, `status` | read | Inventory across nodes; manifest timeout 60 000 ms |
| `show <id>` | read | One record by stable id; `--receipt` (local terminal only, with `--local`) adds the failed-run receipt |
| `cancel <id>` | write | Cancels a pending local durable task through the task owner |
| `dream --all-brains [--scheduled]` | write | See [Scheduled Dream](dream-schedule.md) |
| `schedule`, `run`, `unschedule` | write | Composed-command bindings, see [Composed commands](composed-commands.md) |
| `place <plugin> (--node <hostname\|self> \| --off) [--task "<command>"]` | write | See [Placing selected-node tasks](../workflows/place-selected-node-tasks.md) |

Filters: `--local`, `--node <id|hostname>`, `--source <source>`, `--trigger <kind>`, `--state <state>`, `--json`. When `show <id>` is used, the id prefix before `:` selects the source if it is a known source, so only that source is collected ([cli.mjs](../../cli.mjs)).

## Sources

`SOURCES` in [adapters.mjs](../../adapters.mjs):
`plugin-tasks`, `task-queue`, `research-queue`, `daemon`, `workflows`, `composed-commands`, `operating-system`, `agent-platforms`.
`inventorySources(source)` returns all of them, or only the one named, and throws `Unknown source` otherwise.

- **plugin-tasks**: manifest `tasks` of every installed plugin plus the composed-command bindings (appended to the `automations` plugin's tasks via `asTasks`). Each record carries `last_run`, built from `plugin.task_run` events; the most recent non-`idle` event wins. A run's state is `failed` for timeouts, `review`/`in-progress`/`idle` when the event outcome says so, otherwise `success`/`failed`/`unknown`. Timeouts report exit code 124 (`TASK_TIMEOUT_EXIT_CODE`), and the receipt keeps `child_exit_code`. Review summaries, `attempts` and `recovered_from` are passed through.
- **composed-commands**: lists reusable commands; a command with a binding in the current workspace shows trigger `cron` with its schedule, state `bound`, plus `binding_id` and the matching `plugin-tasks` automation id. Unbound commands are state `definition`, trigger `manual`.
- **agent-platforms**: now reports managed Metaharness processes, not "unsupported". It loads the `meta-harness` plugin's `process-manager` runtime module, skips remote records, and maps each process to state (`starting`, `running`, `stopped`, `completed`, `failed`, `cancelled`, else `unknown`). Coverage is always `partial` with the note that other agent activity is not reported; it is `unsupported` when the module is missing and `disabled` when the plugin is disabled.
- **operating-system**: launchd on macOS, crontab, and systemd timers on Linux. On Linux the `--user` scope is queried directly when `DBUS_SESSION_BUS_ADDRESS` or `XDG_RUNTIME_DIR` is set, otherwise with `--user --machine=@.host`, so headless mesh sessions still see user timers.
- **task-queue**, **research-queue**, **daemon**, **workflows**: unchanged adapters in [adapters.mjs](../../adapters.mjs) and [capability/](../../capability/).

`boundedCommand` runs external inventory commands with a 4 000 ms default timeout via `AbortSignal`; a timeout surfaces as `ETIMEDOUT`.

## Mesh composition

`meshAutomationInventory` in [inventory.mjs](../../inventory.mjs):

1. Self is collected last. Peers are queried first (over mesh exec) so a synchronous local scan cannot stall peer deadlines.
2. Peers run the fixed read-only command `total-recall automations list --local --json`, with `--source <source>` appended when filtered; timeout 15 s. Output may be surrounded by log lines, but exactly one versioned (`schema_version: 1`) inventory is accepted; peer output over 4 MiB is rejected.
3. If peer exec fails, the fallback uses mesh-sync authorization and `/api/mesh/plugins/installed` (5 s), yielding `partial` coverage for `plugin-tasks` and `unsupported` for the rest. Authorization is resolved lazily and once.
4. Node statuses: `ok`, `partial`, `offline`, `unauthorized`, `unsupported`, `unreachable`. Coverage statuses: `ok`, `partial`, `unsupported`, `disabled`, `error`, `unauthorized`, `offline`. Peer records never advertise mutation actions.
5. With no `--source`, the local scan finishes the operating-system source before reading plugin tasks, because the plugin catalog scan blocks the event loop.

The result is `{ schema_version: 1, checked_at, complete, nodes }`; `complete` is true only when every node is `ok`.

## Related pages

- [Scheduler](scheduler.md)
- [Composed commands](composed-commands.md)
- [Scheduled Dream](dream-schedule.md)
- [Failure incidents](../concepts/failure-incidents.md)
- [Quickstart](../quickstart.md)
