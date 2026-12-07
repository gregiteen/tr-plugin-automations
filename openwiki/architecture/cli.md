---
title: Automations CLI reference
description: Look up Automations commands, inventory filters, output fields, and host timeouts.
type: reference
tags: [automations, cli, inventory]
---

# Automations CLI reference

Run `total-recall automations --help` or `total-recall automations -h` for usage. Results are JSON by default, and the CLI accepts `--json` explicitly. The table shows arguments after `total-recall automations`. [CLI handler](../../cli.mjs) · [Plugin manifest](../../plugin.json)

| Command | Behavior |
| --- | --- |
| `list` | Return a schema version 1 inventory with `checked_at`, `complete`, and `nodes`. |
| `status` | Return inventory coverage and per-node `counts` by observed state in place of each node's `automations` array. |
| `show <automation-id>` | Collect the source encoded in the ID unless `--source` is supplied, then return the single matching `automation` with `schema_version` and `checked_at`. Missing or ambiguous IDs fail. |
| `cancel <automation-id>` | Ask the durable task owner to cancel one pending local task. Accepts the ID and optional `--json`. |
| `schedule <command> --cron "<five fields>" [-- <command arguments>]` | Bind a registered composed command to local cron. See [composed commands](../workflows/composed-commands.md). |
| `run <command-or-binding-id>` | Run the saved binding in its original workspace. |
| `unschedule <command-or-binding-id>` | Remove the local timer and retain its command registration. |
| `place <plugin>` | Use `--node <hostname-or-self>` to set placement or `--off` to clear it. Use `--task "<command>"` to target one selected-node manifest task. See [task placement](../workflows/placement.md). |
| `dream --all-brains [--scheduled]` | Run all-brain Dream directly or advance the saved cycle. See [Dream](../workflows/dream.md). |

## Read options

- `--local` limits collection to this node. `--node <id-or-hostname>` selects an inventory node after collection by exact node ID, hostname, or IP. An unknown node fails.
- `--source <source>` scopes local and peer collection to one of the eight [inventory sources](automations.md#inventory-sources). `--trigger <kind>` and `--state <state>` filter returned records by exact values.
- Read options apply to `list`, `status`, and `show`. Only `show <plugin-task-id> --local` accepts `--receipt`, and it requires a local terminal.
- `list` and `status` report `pendingCount` for matching records in state `pending` or `queued`, `queueDepthThreshold: 100`, and `queueDepthWarning: true` above 100.
- The manifest declares 60 seconds each for `list`, `status`, and `show`, 25 seconds for `place`, 125 seconds for `run`, and 600 seconds for `dream`.

[CLI handler](../../cli.mjs) · [Inventory filters](../../inventory.mjs) · [Plugin manifest](../../plugin.json)

## Checkout verification

`npm test` runs Vitest with root and `ui/*.spec.mjs` specs. The package at this revision is `tr-plugin-automations` 1.4.9 and pins `total-recall-brain` 3.52.20 as a development dependency and `@gregiteen/ssss-cli` 0.14.8 as a runtime dependency. The repository quality configuration declares `total-recall code-quality plugin-check` and `npm run test`. [Package manifest](../../package.json) · [Vitest config](../../vitest.config.mjs) · [Quality config](../../.agent/skills/code-quality/config.json)
