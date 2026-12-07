---
title: Automations architecture
description: Describe how Automations collects mesh inventory and connects each source to its owner.
type: architecture
tags: [automations, inventory, mesh, sources]
---

# Automations architecture

The host loads `cli.mjs` for CLI requests and starts `scheduler.mjs` as a daemon module. Inventory flows from the CLI to `meshAutomationInventory`, then through local and peer collectors. The [scheduler](scheduler.md) executes manifest tasks and local composed-command bindings. Other inventory sources describe their own automation state. [Plugin manifest](../../plugin.json) · [CLI handler](../../cli.mjs) · [Inventory](../../inventory.mjs)

## Inventory sources

| Source | Evidence collected |
| --- | --- |
| `plugin-tasks` | Installed manifest declarations and local composed-command bindings projected as tasks, with placement, handled slots, and matching `plugin.task_run` events. |
| `task-queue` | Durable task state in the active global and project brains. Pending local tasks can advertise guarded cancellation. |
| `research-queue` | Paged research work, phase, state, and completion timestamps. |
| `daemon` | Background-worker health, package maintenance, and watcher declarations. Individual watcher registration remains unknown. |
| `workflows` | SSSS workflow and trigger documents with trigger type, schedule or event summary, and timezone when supplied. Runner availability remains unknown. |
| `composed-commands` | Commands on the workspace's command surface. A local binding changes the entry from `definition` to `bound` and provides the ID of the corresponding `plugin-tasks` record. |
| `operating-system` | macOS launchd definitions and observed state, Linux system and user timer definitions with loaded state when present, and the current user's crontab on both platforms. OS command arguments and environments stay out of the records. |
| `agent-platforms` | Locally owned Metaharness Process Manager records, with harness, state, start time, and terminal time and exit code when available. Coverage is `partial` when this collector succeeds because its scope is managed processes. |

The local context deduplicates active global and project brains by resolved brain directory. Record IDs use the source and a 20-character digest of the node identity and source key. The Metaharness adapter excludes remote-owned records and reports `unsupported` when its process module is absent or `disabled` when activation is off. [Source adapters](../../adapters.mjs)

## Local and peer collection

With `--source`, Automations invokes only the named local adapter and makes the corresponding source-scoped peer request. A full local inventory lets operating-system collection finish before the plugin catalog scan. This keeps synchronous catalog I/O from delaying timer command output. On headless Linux with neither `DBUS_SESSION_BUS_ADDRESS` nor `XDG_RUNTIME_DIR`, systemd user inventory uses `systemctl --user --machine=@.host`. [Source adapters](../../adapters.mjs) · [Inventory tests](../../inventory.spec.mjs)

For a mesh read, peer requests settle before local collection. Mesh executes the fixed read-only command `total-recall automations list --local --json` on online peers, adding `--source` when supplied, with a 15-second transport timeout. The response must describe one self node in schema version 1. If that read fails, a separate mesh-authenticated request to `/api/mesh/plugins/installed` can recover partial plugin declarations. Other requested sources then report `unsupported`. Offline, unauthorized, and failed collection remain visible, and peer records carry no local actions. [Inventory](../../inventory.mjs)

## Reusable capability and Home

The manifest exports `collectSources` from `capability/index.mjs`. Applications pass explicit source IDs, adapters, and `checkedAt`. The default cap is 10,000 records per source. A missing adapter, failed read, or exceeded cap produces explicit coverage. Mesh transport and task execution live outside this export. Use `total-recall plugin vendor <path-to-this-checkout>` to select this capability for an application. [Capability](../../capability/index.mjs) · [Plugin manifest](../../plugin.json) · [Installation and ownership](../../README.md#installation-and-ownership)

The manifest registers the `tr-automations` Home panel. It starts with local inventory and can switch to mesh scope. It displays coverage and observed outcomes and delegates advertised write actions through the host command bridge with confirmation. [Plugin manifest](../../plugin.json) · [Home UI](../../ui/home.js)

See the [CLI reference](cli.md) and the [inventory workflow](../workflows/inventory.md).
