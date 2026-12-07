---
title: Automation evidence
description: Interpret automation declarations, runner availability, handled slots, and observed outcomes.
type: concept
tags: [automations, coverage, receipts]
---

# Automation evidence

A `declared` plugin task comes from a manifest or a local composed-command binding. Its placement and activation are separate from `runner_available`, which may be unknown. A selected-node task with known placement data and no assigned node is `unplaced`. A peer projection that omits placement data reports `unknown` for selected-node placement. [Source adapters](../../adapters.mjs)

`last_handled_slot` is the scheduler's stored minute for that command. The first observation of a manifest task can set this field before any execution. `last_handled_outcome` attaches the event for that exact slot, or has `state: unknown` if the event is missing. `last_run` comes from the latest matching non-`idle` event. For example, after an idle Dream tick, `last_handled_outcome.state` can be `idle` while `last_run` still shows the earlier cycle result. [Scheduler](../../scheduler.mjs) · [Source adapters](../../adapters.mjs)

An observed run can be `success`, `failed`, `review`, `in-progress`, or `idle` where applicable. A timed-out run is `failed` with exit `124`, including when a historical event recorded a child exit of `0`. Source coverage gives a separate account of whether the collector could retrieve evidence. [Scheduler](../../scheduler.mjs) · [Source adapters](../../adapters.mjs) · [Peer inventory](../../inventory.mjs)

- [Inspect inventory and failure receipts](../workflows/inventory.md)
- [Read scheduler and incident behavior](../architecture/scheduler.md)
