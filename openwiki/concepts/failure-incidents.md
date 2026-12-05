---
type: concept
title: Failure Incidents and Alerts
description: How repeated scheduled-task failures are grouped into incidents, alerted once and closed by a verified success.
tags: [incidents, alerts, operator-alerts, scheduler]
---

# Failure Incidents and Alerts

The scheduler ([scheduler.mjs](../../scheduler.mjs)) keeps one incident per plugin command in the plugin record's `task_incidents`: `{ firstSlot, failures, alerted }`.

- A failed run (including a timeout) creates or increments the incident.
- A successful or `review` run clears it; the next event carries `recovered_from: <firstSlot>`. `in-progress` and `idle` outcomes leave it as it was.
- An alert is sent at most once per incident, when `failures >= 2`, or immediately when the failed command is the plugin's declared monitoring command (`manifest.alerts.command` equals the subcommand). `manifest.alerts.on_task_failure === false` disables alerts.
- The alert calls the `operator-alerts` plugin's `send` subcommand (30 s timeout) with `--source automations` and a stable `--event-id` derived from host, plugin, command and the first failed slot. If that plugin is missing the alert result is `sent: false` with an error, and the scheduler retries on the next failure because `alerted` stays false.
- Raw output stays in the local receipt; the alert text only points to Automations. Read it with `total-recall automations show <id> --local --receipt` in a terminal.

Retry before escalation: only an owner response with `error.retryable: true` is replayed once, within the same slot.

See [Scheduler](../architecture/scheduler.md).
