---
title: Schedule a composed command
description: Bind a registered Composable CLI command to a local cron schedule and inspect its execution.
type: guide
tags: [automations, composable-cli, bindings, cron]
---

# Schedule a composed command

Composable CLI owns command definitions and approval. Register the command through `total-recall composable-cli create` and run the binding commands from the workspace that resolves it. Composable CLI must be installed and enabled there. [Owning skill](../../skills/automations/SKILL.md) · [Binding handler](../../bindings.mjs)

```sh
total-recall automations schedule <command> --cron "0 9 * * 1"
total-recall automations schedule <command> --cron "0 9 * * 1" -- --format json
total-recall automations run <command-or-binding-id>
total-recall automations unschedule <command-or-binding-id>
```

The second example saves arguments for a command that accepts `--format json`. Place Automations options before the `--` separator. The binding supports up to 64 arguments of up to 4,096 characters each. It rejects null bytes and the confirmation arguments `--yes` and `-y`. Cron uses the scheduling node's local timezone, and `schedule` returns the normalized schedule, binding ID, and timezone. [CLI handler](../../cli.mjs) · [Binding handler](../../bindings.mjs) · [Cron parser](../../cron.mjs)

## Approval and storage

The handler resolves the same command entry the core CLI would dispatch, using provider-aware directories when supported and the older core directory resolver otherwise. It checks for shadowing and rejects names taken by built-in commands or plugin CLI handlers. The active entry must be a registered regular file with matching scope and a matching SHA-256 digest, with risk `read` or `write`. [Binding handler](../../bindings.mjs) · [Binding tests](../../bindings.spec.mjs)

The binding is a local JSON file at `~/.total-recall/automations/commands/<binding-id>.json`. Its ID is stable for the canonical workspace path and command name. Repeating the same schedule, source, digest, and arguments preserves the existing binding and its creation time. Changing those fields replaces the binding under the same ID and resets its scheduling boundary. Older bindings without saved arguments run with an empty argument list. [Binding handler](../../bindings.mjs) · [Scheduler](../../scheduler.mjs)

## Execution and run evidence

The scheduler projects a binding as `automations run <binding-id>`. A manual `run` goes through the same binding handler and uses the stored workspace and arguments. Use the registered name from its workspace or the binding ID from any directory. Before launch, the handler verifies the workspace and rechecks the resolved source and digest. If the approved source or digest changes, register the updated command and run `schedule` again to approve it. The underlying command remains callable as `total-recall <command>`. `unschedule` removes the binding file and retains the command. [Binding handler](../../bindings.mjs) · [Scheduler](../../scheduler.mjs)

The runner gives the composed child 110 seconds. The plugin declares 125 seconds for `run`. A failed child returns a nonzero `exit_code` and an error describing the exit, signal, timeout, or spawn failure. When available, `stderr_tail` holds up to 1,000 characters of redacted stderr. [Binding handler](../../bindings.mjs) · [Plugin manifest](../../plugin.json) · [Diagnostic redaction](../../diagnostics.mjs)

From the bound workspace, `total-recall automations list --local --source composed-commands` identifies `bound` records. Follow a record's `automation_id` to the scheduled task using `total-recall automations show <automation-id> --local`. The scheduled task holds the observed cron outcome, including the error and stderr in its local [failure receipt](inventory.md#read-a-schedule-and-its-receipt) when applicable. An on-demand run returns its result directly. The cron receipt updates when the scheduler runs the binding. [Source adapters](../../adapters.mjs) · [CLI handler](../../cli.mjs) · [Scheduler](../../scheduler.mjs)
