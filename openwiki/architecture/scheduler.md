---
type: component
title: Scheduler Architecture
description: Manages scheduled plugin tasks with cron-based execution and distributed node coordination.
tags: [scheduling, plugins, tasks, cron]
sources:
  - id: openwiki-source-80bc1ef1cab9cfdc8d93ade1
    resource: repo://scheduler.mjs
  - id: openwiki-source-d3bff4eaa74e1ea06d63c282
    resource: repo://scheduler.spec.mjs
generated: { by: "openwiki/0.7.3", at: "2026-11-07T21:36:49.071Z" }
verified:
  - by: openwiki/0.7.3
    at: 2026-11-09T22:09:53.084Z
---

# Scheduler Architecture

The scheduler module handles time-based execution of plugin tasks across a distributed Total Recall mesh. It provides:

1. Cron-based scheduling of plugin commands
2. Distributed node coordination for selected-node tasks
3. Missed slot catch-up with exactly-once semantics
4. Timeout and failure handling

## Core Responsibilities

- **Cron Parsing & Matching**: Validates and evaluates cron expressions against current time
- **Slot Management**: Tracks last execution time to prevent duplicate runs
- **Task Execution**: Runs plugin commands with proper timeouts and isolation
- **Node Coordination**: Handles selected-node task placement
- **Failure Handling**: Captures output tails and manages alerts

## Key Components

```mermaid
graph TD
    A[Plugin Manifest] -->|Defines| B(Scheduled Tasks)
    B --> C{Cron Schedule}
    C -->|Matches| D[Current Time]
    D --> E[Execution Slot]
    E --> F[Plugin Command]
    F --> G[Run History]
    G --> H[Next Slot]
```

## Execution Flow

1. **Task Discovery**: Loads tasks from plugin manifests
2. **Slot Calculation**: Determines if current/missed slots need running
3. **Node Check**: Verifies if task should run on this node
4. **Command Execution**: Runs plugin CLI command in isolated process
5. **Result Recording**: Updates last run time and records outcome

## Distributed Coordination

Selected-node tasks use a plugin's `task_nodes` record to determine which node should execute them. The scheduler compares:

- Task's `placement: selected-node` flag
- Current node's hostname/IP
- Plugin record's `task_nodes[command]` value

## Time Handling

- **Minute Slots**: Granularity for scheduling (e.g. `2026-09-22T14:05`)
- **Catch-up**: Runs at most 24 hours of missed slots (configurable)
- **Timeouts**: Respects task-specific or command-default timeouts

## Error Handling

- Captures last 2000 bytes of failed command output
- Supports operator alerts for critical failures
- Maintains separate last-run and last-handled-slot tracking

## Configuration

Configured through plugin manifests:

```yaml
tasks:
  - command: "cleanup --auto"
    schedule: "0 2 * * *"
    timeout_ms: 300000
    placement: "selected-node"  # or omitted for all nodes
```

## Dependencies

- **Plugin System**: For command execution and state storage
- **Mesh**: For node identity and coordination
- **Logging**: For operation tracking
- **Event System**: For recording task executions
