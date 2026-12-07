---
title: Inspect automation inventory
description: Check source coverage, look up an observed run, and inspect a failed schedule from its owning node.
type: guide
tags: [automations, inventory, coverage, receipts]
---

# Inspect automation inventory

```sh
total-recall automations list --local --source task-queue --json
total-recall automations list --source agent-platforms --json
total-recall automations status --source operating-system --node <id-or-hostname>
```

Check `nodes[].coverage` for each requested source. An inventory is `complete` when every collected node has status `ok`. A node has `ok` status when each requested source is `ok` or `disabled`. A partial read can still contain records. `--source` limits the collectors and their coverage to a single source. `--node` selects a node from the collected result, and `--local` is the option that skips peer reads. [Inventory](../../inventory.mjs) · [Source adapters](../../adapters.mjs)

## Read a schedule and its receipt

```sh
total-recall automations list --local --source plugin-tasks
total-recall automations show <plugin-task-id> --local
total-recall automations show <plugin-task-id> --local --receipt
```

Choose an ID from the inventory on the node that owns the task. Compare `last_run` with `last_handled_slot` and `last_handled_outcome`. A later `idle` slot can be the latest handled outcome while `last_run` retains an earlier run. The run projection can carry `review_summary`, `attempts`, and `recovered_from` when the event provides them. [Source adapters](../../adapters.mjs) · [Automation evidence](../concepts/index.md)

Run the receipt request from a terminal on that same node. The normal `show` output contains outcome fields. `--receipt` adds `last_run.receipt` when the latest non-idle event has `ok: false`. That object contains `timed_out`, `duration_ms`, and a redacted `output_tail` of up to 2,000 characters before redaction. For a timeout, it also contains `child_exit_code`. Older timeout events without that field use the event's recorded exit code for the child code. The projected run exit is `124` in either case. [CLI handler](../../cli.mjs) · [Source adapters](../../adapters.mjs) · [Diagnostic redaction](../../diagnostics.mjs)

A manual invocation of a manifest task uses the owning plugin's CLI and the exact manifest arguments. Only execution through the scheduler writes the scheduler's slot and `plugin.task_run` receipt. [Owning skill](../../skills/automations/SKILL.md) · [Scheduler](../../scheduler.mjs)

## Cancel a pending local task

```sh
total-recall automations cancel <local-task-id>
```

Use a `task-queue` ID from local inventory. The owner must support conditional cancellation. Automations requests `expectedStatus: pending` and reports success only after the saved task reads back as `cancelled`. Peer records carry no cancellation actions. [Source adapters](../../adapters.mjs) · [Inventory](../../inventory.mjs)
