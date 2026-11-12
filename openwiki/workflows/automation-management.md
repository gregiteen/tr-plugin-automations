---
type: workflow
title: Automation Management
description: Workflows for listing, checking status, and canceling automations in the Total Recall system.
tags: [automation, cli, workflow]
---

# Automation Management

The Total Recall CLI provides commands to manage automations across the mesh, including listing, status checks, and cancellation.

## Listing Automations

To list all automations and their source coverage:

```bash
total-recall automations list --json
```

To filter by source (e.g., task queue):

```bash
total-recall automations list --source task-queue
```

The output includes:
- Automation IDs
- Source types (plugin-tasks, task-queue, etc.)
- States (pending, in-progress, completed)
- Last run times
- Available actions (like cancellation)

## Checking Status

To report automation states and source coverage:

```bash
total-recall automations status --node <node-id>
```

Status indicators:
- `ok`: Source fully operational
- `partial`: Partial coverage or limits hit
- `error`: Source failed
- `unauthorized`: Access denied
- `unsupported`: Source not available

## Canceling Automations

To cancel a pending local task:

```bash
total-recall automations cancel <task-id>
```

Requirements for cancellation:
1. Task must be in "pending" state
2. Must be a local durable task
3. Owner must support cancellation
4. Owner must confirm the transition to "cancelled"

## Workflow Details

### Listing Process
1. Collects records from all sources via adapters
2. Normalizes into consistent format
3. Applies filters if specified
4. Returns complete or partial inventory

### Status Tracking
- Tracks last run times and outcomes
- Reports source health (ok/error/unsupported)
- Provides node-level counts by state

### Cancellation Flow
1. Validates task exists and is pending
2. Calls owner-specific cancel operation
3. Verifies owner confirmed cancellation
4. Returns success/failure

## Related Pages
- [Automations Architecture](../architecture/automations.md)
- [CLI Reference](../reference/cli.md)