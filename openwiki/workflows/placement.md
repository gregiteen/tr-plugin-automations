---
title: Place a selected-node task
description: Assign or clear the mesh node for one or all selected-node tasks declared by a plugin.
type: guide
tags: [automations, placement, mesh]
---

# Place a selected-node task

```sh
total-recall automations place <plugin> --node <hostname>
total-recall automations place <plugin> --node self --task "<exact manifest command>"
total-recall automations place <plugin> --off --task "<exact manifest command>"
```

Use the ID of a valid installed plugin with a manifest task marked `placement: selected-node`. Supply exactly one of `--node` and `--off`. Without `--task`, the command targets all of the plugin's selected-node tasks. With it, the value must match the full manifest `command`, including its arguments. `self` requires a mesh hostname for the current machine. A named node must resolve through Mesh and have a hostname. [CLI handler](../../cli.mjs) · [Placement handler](../../place.mjs)

The handler stores the canonical hostname under `task_nodes[command]` in the owning plugin's record. `--off` removes that entry. The response includes the target commands, their cron schedules, the placement before and after, and the `changed` list. Placement takes effect when the scheduler next evaluates an eligible slot. [Placement handler](../../place.mjs) · [Scheduler](../../scheduler.mjs)

Check `selected_node` and `placement_state` with `total-recall automations list --source plugin-tasks`. A selected-node task with no saved assignment stays idle and appears as `unplaced` when the collector has the canonical placement data. A metadata-only peer may report `unknown` placement. Per-node tasks follow normal [scheduler eligibility](../architecture/scheduler.md#placement-and-cron). [Source adapters](../../adapters.mjs) · [Inventory](../../inventory.mjs)
