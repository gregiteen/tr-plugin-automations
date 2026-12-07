---
title: Scheduler architecture
description: Explain how the daemon selects cron slots, runs plugin tasks, and records outcomes and incidents.
type: architecture
tags: [automations, scheduler, cron, incidents]
---

# Scheduler architecture

The Total Recall daemon starts Automations through the manifest's `runtime.daemon` entry. The scheduler uses the home directory as its default project root so it runs in the global brain context. It checks immediately on startup and every 60 seconds, skips ticks while one is active, and runs due tasks sequentially. It discovers valid, enabled plugins with manifest tasks and adds local [composed-command bindings](../workflows/composed-commands.md) to Automations' own task list. [Plugin manifest](../../plugin.json) · [Scheduler](../../scheduler.mjs)

## Placement and cron

A manifest task declares `command` and `schedule`, with optional `intent`, `placement`, and `timeout_ms`. The scheduler splits `command` on whitespace and passes the first word and remaining arguments to the plugin runner. It uses the task's integer timeout, then the subcommand's declared `timeout_ms` or `timeoutMs`, then `60000` ms. [Scheduler](../../scheduler.mjs)

Tasks run per node by default. A `selected-node` task runs only when `task_nodes[command]` matches the current mesh hostname after normalization or its IP, and the current node has a mesh hostname. Use the [placement workflow](../workflows/placement.md) to set that field. [Scheduler](../../scheduler.mjs) · [Placement handler](../../place.mjs)

The five cron fields are minute, hour, day of month, month, and day of week, in that order. The scheduler matches those fields against the node’s local time. It accepts numeric values, ranges, comma-separated lists, wildcards, and positive steps. Day-of-week `0` and `7` both represent Sunday. When both day fields are restricted, either can match. An invalid expression is logged and skipped. [Cron parser](../../cron.mjs) · [Scheduler](../../scheduler.mjs)

## Slot selection and persistence

The slot key is a local minute such as `2026-09-22T14:05`. At first sight of an eligible manifest task, the scheduler records the current minute and waits for a later match. Composed commands use the minute of their binding creation or update as the earliest boundary, advanced to the previously handled slot if that slot is newer. The scheduler searches the most recent 1,440 minutes, including the current minute, for the latest match strictly after the boundary. It runs that slot and skips earlier missed matches. [Scheduler](../../scheduler.mjs) · [Binding storage](../../bindings.mjs)

The scheduler attempts to append a `plugin.task_run` event after execution and patches the plugin record's `task_runs` and `task_incidents` after processing that plugin. Event and plugin-record writes are separate and errors are logged. A persisted handled slot prevents another normal tick from selecting that minute. A crash or a failed save can leave it eligible again. [Scheduler](../../scheduler.mjs) · [Automation evidence](../concepts/index.md)

## Outcomes and escalation

- A failed first attempt is replayed once in the same slot only when the runner provides parseable JSON with `error.retryable: true`. Timed-out or truncated output is ineligible for replay. The event stores the attempt count and the first failed attempt's exit code and output tail when replayed. [Scheduler](../../scheduler.mjs)
- A timeout is recorded as failure with exit `124` and the actual child exit in `child_exit_code`. The event stores up to 2,000 characters from the end of the output. For failed composed bindings with structured error JSON, the scheduler uses the error and its redacted stderr tail. [Scheduler](../../scheduler.mjs) · [Binding runner](../../bindings.mjs)
- A successful runner result with `status: in-progress` or `status: idle` preserves the incident and exposes that outcome. A JSON `status: review` with a successful runner result or exit `2` is handled as `review` and can retain a `review_summary` of up to 300 characters in the event. A handled terminal success or review clears an open incident and stores its first slot in `recovered_from`. [Scheduler](../../scheduler.mjs)
- Routine failures become eligible for escalation on the second consecutive failed scheduled run. A failed subcommand named by the manifest's `alerts.command` can escalate on the first failure. `alerts.on_task_failure: false` disables escalation. The scheduler calls `operator-alerts send` with a stable incident ID derived from the host, plugin, command, and first failed slot. A failed delivery leaves the incident eligible for another alert attempt on a later failure. Successful delivery marks it alerted until recovery. The alert identifies the slot and reason and points to Automations for the receipt. [Scheduler](../../scheduler.mjs)

Use the [inventory workflow](../workflows/inventory.md) to see the slot, outcome, and local failure receipt.
