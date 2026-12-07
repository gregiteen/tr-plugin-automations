---
title: Automations quickstart
description: Inspect local and mesh automations and use the CLI to look up their outcomes.
type: guide
tags: [automations, quickstart, cli]
---

# Automations quickstart

Use a Total Recall host with the Automations plugin enabled. The plugin ID and CLI namespace are `automations`, and the package is `tr-plugin-automations`. Install from this checkout with `total-recall plugin install <path-to-this-checkout>`. [Plugin manifest](../plugin.json) · [Package manifest](../package.json) · [Installation and ownership](../README.md#installation-and-ownership)

## Read your first record

```sh
total-recall automations --help
total-recall automations list --local --source task-queue --json
total-recall automations show <automation-id> --local
```

Copy the ID from `nodes[].automations[].id`. Check `nodes[].coverage` before interpreting an empty list. `show` returns one record under `automation`. [CLI handler](../cli.mjs) · [Inventory](../inventory.mjs)

```sh
total-recall automations list --json
total-recall automations status --node <id-or-hostname> --source plugin-tasks
```

Omit `--local` for mesh inventory. `status` replaces each node's record list with counts by state. For a failed scheduled task, use `total-recall automations show <plugin-task-id> --local --receipt` from a local terminal. [CLI handler](../cli.mjs) · [Inventory workflow](workflows/inventory.md)

## Make a change

- Cancel a pending local durable task with `total-recall automations cancel <automation-id>`. The task owner must support conditional cancellation. [Task adapter](../adapters.mjs)
- [Schedule, run, or remove a binding for a registered Composable CLI command](workflows/composed-commands.md).
- [Place or unplace a plugin's selected-node tasks](workflows/placement.md).
- [Run Dream directly or inspect its scheduled cycle](workflows/dream.md).

See the [wiki index](index.md) for all pages or the [CLI reference](architecture/cli.md) for command and flag details.
