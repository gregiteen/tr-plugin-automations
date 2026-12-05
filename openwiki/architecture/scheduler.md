---
type: architecture
title: Scheduler Architecture
description: How the daemon-hosted scheduler decides which plugin task slots are due, runs them, retries, records outcomes and escalates failures.
tags: [scheduling, plugins, tasks, cron, incidents]
---

# Scheduler Architecture

[scheduler.mjs](../../scheduler.mjs) is started by the Total Recall daemon through the plugin's `runtime.daemon` declaration; core has no scheduler of its own. `start()` ticks once a minute (and immediately), skips a tick while one is still running, and runs tasks sequentially so a slow plugin cannot multiply processes. It needs `TR_PACKAGE_ROOT` and loads core modules (`plugin-loader`, `plugin-store`, `plugin-state`, `plugin-runner`, `ssss-operation-service`, `logger`, `mesh`) from it.

## Task sources

- Manifest `tasks` of each valid plugin with execution enabled: `{ intent, schedule, command, placement?, timeout_ms? }`. `command` is a subcommand followed by arguments and is split on whitespace.
- For the `automations` plugin only, composed-command bindings are added (`asTasks(readBindings())`), each as `command: "run <binding-id>"` with `not_before` set to the binding's creation time. See [Composed commands](composed-commands.md).
- The plugin's own manifest task is `dream --all-brains --scheduled` on `0,10,20,30,40,50 3-6 * * *`, placement `per-node` ([plugin.json](../../plugin.json)); see [Scheduled Dream](dream-schedule.md).

## Cron

[cron.mjs](../../cron.mjs) parses five fields. Each comma part must be `*`, `n` or `a-b`, optionally with `/step`; anything else throws `Invalid cron field`. Invalid schedules are skipped with a warning.

## Slots and catch-up

- Slots are local minute keys such as `2026-09-22T14:05` (`minuteSlot`).
- `latestDueSlot` returns the most recent matching slot after the last run, searching back at most 24 h (1 440 minutes). Missed slots collapse into one run.
- The last slot per command is stored in the plugin record's `task_runs`. On first sighting without `not_before`, the present minute is recorded and nothing runs, so installing never triggers a run. With `not_before`, the later of it and the last slot is the lower bound, so a new binding can run at its first matching slot.

## Placement

`placement: selected-node` tasks run only where `plugin_record.task_nodes[command]` equals this node's IP or matches its hostname through `meshNodeKey`; unselected nodes stay idle. Default `per-node` runs everywhere. Set the selection with `automations place` ([guide](../workflows/place-selected-node-tasks.md)).

## Timeouts

`timeout_ms` on the task, else the subcommand's `timeout_ms`/`timeoutMs` in `manifest.cli.subcommands`, else 60 000 ms. A timeout is recorded as exit code 124; the child's own code is kept as `child_exit_code` in the event.

## Outcomes

Each run resolves from the JSON body of stdout (not for timed-out or truncated output):

- `status: "review"` with exit 0 or 2 counts as handled (`needsReview`), carrying `reviewSummary` truncated to 300 characters.
- `status: "in-progress"` or `"idle"` with success keeps any open incident unchanged and is recorded as `outcome`.
- Otherwise success is `ok`; failure opens or extends an incident.

If the owner's JSON includes `error.retryable === true`, the task is replayed once; the event records `attempts` and `first_attempt`. Composed-command failures report `error` plus up to 1 000 characters of redacted `stderr_tail` as the receipt output.

Every run appends a `plugin.task_run` event under `plugins/<id>/task-<ms>` with slot, ok, exit codes, duration, the last 2 000 characters of output, outcome (`success`, `failed`, `review`, `in-progress`, `idle`), and `recovered_from` when it closes an incident. Run results are logged via `describeRun`.

Escalation is described in [Failure incidents](../concepts/failure-incidents.md).

## Tests

[scheduler.spec.mjs](../scheduler.spec.mjs), [place.spec.mjs](../place.spec.mjs), [bindings.spec.mjs](../bindings.spec.mjs).
