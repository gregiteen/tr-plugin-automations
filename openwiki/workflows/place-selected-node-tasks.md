---
type: guide
title: Placing Selected-Node Tasks
description: Choose or clear the mesh node that runs a plugin's selected-node scheduled tasks.
tags: [placement, mesh, tasks, guide]
---

# Placing Selected-Node Tasks

A plugin task with `placement: selected-node` stays idle until a node is chosen ([Scheduler](../architecture/scheduler.md)). [place.mjs](../../place.mjs) writes that choice.

```bash
total-recall automations place <plugin> --node <hostname|self> [--task "<command>"]
total-recall automations place <plugin> --off [--task "<command>"]
```

- Exactly one of `--node` or `--off` is required; each option may appear once; `--json` is accepted.
- Without `--task`, every selected-node task of the plugin is placed.
- `self` resolves to this machine's mesh hostname; other values must be recorded mesh nodes, else the command fails.
- It errors if the plugin is not installed/valid, declares no selected-node task, or has no such task.
- Only `task_nodes` in the plugin record changes. The result lists each task's `before`/`after` and `changed`; an unchanged placement writes nothing.

Sources: [place.mjs](../../place.mjs), [cli.mjs](../../cli.mjs), [place.spec.mjs](../place.spec.mjs).
