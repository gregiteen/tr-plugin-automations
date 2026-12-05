---
type: architecture
title: Scheduled Dream
description: How the nightly Dream task advances a checkpointed, bounded cycle across every brain on a node.
tags: [dream, scheduling, checkpoint, brains]
---

# Scheduled Dream

`total-recall automations dream --all-brains` runs Dream for every brain on the node. With `--scheduled` it runs [dream-schedule.mjs](../../dream-schedule.mjs) (`runScheduledDream`), which needs the Total Recall host package root. Only `--all-brains`, `--scheduled` and `--json` are accepted ([cli.mjs](../../cli.mjs)). A failed result sets the exit code to the result's `exit_code` or 1.

## Schedule

The manifest task fires every ten minutes between 03:00 and 06:59 local time (`0,10,20,30,40,50 3-6 * * *`) instead of once at 03:40 ([plugin.json](../../plugin.json)). Each firing performs one bounded slice.

## One slice

`advanceDreamCycle`:

- A saved cycle that completed today returns `{ ok: true, status: "idle" }`.
- Brains come from `discoverDreamBrains()`; each runs in a detached worker process (`--brain-worker`) that calls core `runDreamCycle({ ...brain, scheduled: true })`.
- Timeouts: 90 s per brain, 240 s for the first (global) brain; worker output is capped at 256 KiB. Workers are killed as a process group.
- A slice stops before starting a brain that would exceed 420 s total.
- Each brain's result is checkpointed (`ok`, `attempts`, `error` up to 300 characters) in `plugin-state/automations/scheduled-dream.json` under the global brain directory; a brain gets two attempts, fewest-attempted first. A checkpoint from an older cycle version drops its failed records.
- A lease in `plugin-state/automations/dream-leases` (600 s) prevents overlapping slices.

## Results

`{ total, remaining, succeeded, failed: [{ brain, error }] }` plus `status`: `in-progress` while brains remain (the scheduler records it as `outcome: in-progress`, leaving incidents untouched), `success` when all succeed, `failed` when any brain used both attempts. Finishing writes `completedOn` for the day.

See [Scheduler](scheduler.md) and [Failure incidents](../concepts/failure-incidents.md).
