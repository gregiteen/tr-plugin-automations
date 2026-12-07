---
title: Run Dream and inspect scheduled progress
description: Distinguish the direct all-brain Dream run from the bounded scheduled cycle that checkpoints each brain.
type: guide
tags: [automations, dream, checkpoints, scheduler]
---

# Run Dream and inspect scheduled progress

Dream includes decay. Automations declares one per-node task named `Dream every brain on this node`. It runs `dream --all-brains --scheduled` on `0,10,20,30,40,50 3-6 * * *`, every ten minutes from 03:00 through 06:50 in the daemon's local time. The manifest gives the Dream subcommand 600,000 ms. [Plugin manifest](../../plugin.json) · [Owning skill](../../skills/automations/SKILL.md) · [Scheduler](../../scheduler.mjs)

## Advance the scheduled cycle

`total-recall automations dream --all-brains --scheduled` advances the same local checkpoint the daemon uses. The worker discovers targets through Core and guards the cycle with a 600-second lease. It saves state at `<global-brain-dir>/plugin-state/automations/scheduled-dream.json` and keeps leases in the sibling `dream-leases/` directory. Each brain runs in a separate child using Core's `runDreamCycle` with `scheduled: true`. [Scheduled Dream worker](../../dream-schedule.mjs)

A slice has a seven-minute budget. The first discovered brain gets a 240-second timeout and other brains get 90 seconds. The worker starts a brain only when its full timeout fits in the remaining budget. It saves each attempt, skips successful brains, and gives failed brains one retry. Targets with no attempt take precedence over retries. An unfinished cycle continues across local midnight. When migrating an unfinished checkpoint to the current version, the worker retains successes and clears failed legacy attempts. [Scheduled Dream worker](../../dream-schedule.mjs) · [CLI tests](../../cli.spec.mjs)

An unfinished slice returns `ok: true`, `status: in-progress`, and progress counts. A finished cycle returns `success` or `failed`, and `failed` lists brains that exhausted both attempts and their errors. The worker marks the cycle complete for the local date even if some brains exhausted both attempts. A later slice that day returns `idle`. Inspect the Dream row in `total-recall automations list --local --source plugin-tasks`. The scheduler records idle ticks in handled-slot evidence while inventory keeps the latest non-idle run visible. [Scheduled Dream worker](../../dream-schedule.mjs) · [Scheduler](../../scheduler.mjs) · [Source adapters](../../adapters.mjs)

## Run directly

```sh
total-recall automations dream --all-brains --json
```

Without `--scheduled`, the handler checks `total-recall dream --help` for `--all-brains`, then launches `total-recall dream --all-brains --json` without a shell. The inner child has a 30-minute timeout and the manifest declares a 10-minute host budget for the Automations subcommand. The handler requires nonempty, structured per-brain results and returns a failure for unsupported Core, invalid output, process errors, signals, or failed results. The direct result contains `exit_code`, `child_exit_code`, and `results`. [CLI handler](../../cli.mjs) · [Plugin manifest](../../plugin.json)
