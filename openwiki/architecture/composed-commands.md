---
type: architecture
title: Composed Command Schedules
description: How a registered Composable CLI command is bound to a cron schedule, approved by digest, run on demand and picked up by the scheduler.
tags: [composed-commands, bindings, cron, composable-cli]
---

# Composed Command Schedules

[bindings.mjs](../../bindings.mjs) lets a command registered with `total-recall composable-cli create` run on a local cron schedule. Declared in [plugin.json](../../plugin.json) as `schedule`, `run` (timeout 125 000 ms) and `unschedule`; parsed in [cli.mjs](../../cli.mjs).

## Commands

```bash
total-recall automations schedule <command> --cron "<five fields>" [-- <command arguments>]
total-recall automations run <command|binding-id>
total-recall automations unschedule <command|binding-id>
```

Names match `^[a-z][a-z0-9-]{0,63}$`. `schedule` needs exactly `--cron <value>`; `run` and `unschedule` accept only the name or id and `--json`.

## Binding files

Stored one per file at `~/.total-recall/automations/commands/<binding-id>.json` (directory mode 0700, file 0600, written atomically). The id is `binding-` plus the first 20 hex characters of a SHA-256 over `[cwd, name]`, so a command bound in two workspaces has two bindings. A file records `version: 1`, `name`, `cwd`, `source` (real path), `digest`, `args`, `schedule`, `createdAt`. `readBindings` rejects any malformed file with an error and validates the cron.

Arguments: at most 64, each a string up to 4 096 characters without NUL, and never `--yes` or `-y`.

## Approval

`schedule` requires, in the current workspace: Composable CLI installed and enabled; a registered command whose name is not shadowed, is not a built-in, secret or plugin command, and whose registry record has risk `read` or `write`, a matching scope, and a `code_sha256` equal to the file's current digest. Scheduling the same schedule, source, digest and arguments again is a no-op.

`run` re-checks the digest and the workspace path; if the command changed it fails with "Schedule it again to approve this version." It executes `bin/total-recall.mjs <name> <args...>` without a shell in the binding's directory, with a 110 000 ms timeout and a 512 KiB buffer.

## Failures

A failed run returns `ok: false` with `exit_code`, an `error` naming the exit code, the signal, the timeout or the runner error, and `stderr_tail` (last 1 000 characters, credential-looking lines replaced by `[credential diagnostic omitted]` through [diagnostics.mjs](../../diagnostics.mjs)). The scheduler stores these in the local receipt.

## Scheduler link

The scheduler converts each binding into a task `run <binding-id>` for the `automations` plugin, with `not_before` set to `createdAt`. The inventory shows the binding under `composed-commands` and the task under `plugin-tasks` ([Automations architecture](automations.md)). A validation fallback keeps this working on cores before 3.52.10 that lack provider-aware command resolution.

See also [Scheduler](scheduler.md).
