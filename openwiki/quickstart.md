---
type: guide
title: Quickstart
description: Entry point for the Automations plugin documentation, with the common commands and a map of every page.
tags: [automations, quickstart, navigation]
---

# Quickstart

The Automations plugin runs scheduled plugin tasks from the Total Recall daemon and reports automation sources, triggers, observed outcomes and per-node coverage ([plugin.json](../plugin.json), version 1.4.9).

## Page map

- [Automations Architecture](architecture/automations.md): sources, mesh inventory, command set.
- [Scheduler Architecture](architecture/scheduler.md): slots, catch-up, placement, retries, outcomes.
- [Composed Command Schedules](architecture/composed-commands.md): `schedule`, `run`, `unschedule`.
- [Scheduled Dream](architecture/dream-schedule.md): the checkpointed nightly Dream cycle.
- [Failure Incidents and Alerts](concepts/failure-incidents.md)
- [Placing Selected-Node Tasks](workflows/place-selected-node-tasks.md)
- Section indexes: [architecture](architecture/index.md), [concepts](concepts/index.md), [workflows](workflows/index.md).

## Common commands

```bash
total-recall automations list --json                       # all nodes, all sources
total-recall automations list --source agent-platforms     # managed Metaharness processes
total-recall automations status --node <node>
total-recall automations show <automation-id> [--local --receipt]
total-recall automations cancel <local-task-id>
total-recall automations dream --all-brains [--scheduled]
total-recall automations schedule <command> --cron "0 9 * * 1" [-- <args>]
total-recall automations run <command-or-binding-id>
total-recall automations unschedule <command-or-binding-id>
total-recall automations place <plugin> (--node <hostname|self> | --off) [--task "<command>"]
```

Filters: `--local`, `--node`, `--source`, `--trigger`, `--state`. Sources: `plugin-tasks`, `task-queue`, `research-queue`, `daemon`, `workflows`, `composed-commands`, `operating-system`, `agent-platforms` ([cli.mjs](../cli.mjs), [adapters.mjs](../adapters.mjs)).

## Install and test

```bash
total-recall plugin install <path-to-this-checkout>
total-recall plugin vendor <path-to-this-checkout>   # for applications you ship
npm test                                             # vitest run
```

The longer walkthrough is in [docs/QUICKSTART.md](../docs/QUICKSTART.md).
