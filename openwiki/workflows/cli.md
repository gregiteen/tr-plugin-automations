---
type: workflow
title: CLI Workflows  
description: Command-line interface for inspecting and managing automation records across the mesh network
tags: [cli, automations, management]
---

# CLI Workflows

The Total Recall CLI provides commands to inspect and manage automation records across the autonomous mesh network. It supports both local node and mesh-wide operations.

## Commands

### `list`

Lists automation records and source coverage across the mesh. Shows the current state of automations from all supported sources.

```bash
total-recall user-automations list [options]
```

### `status` 

Reports node and source coverage, along with observed automation states. Provides a high-level overview of mesh health.

```bash
total-recall user-automations status [options]
```

### `show`

Inspects a single automation record by id. Useful for detailed debugging and analysis.

```bash
total-recall user-automations show <id> [options]
```

### `cancel`

Cancels a pending local durable task through its owner. Can only cancel tasks on the local node.

```bash 
total-recall user-automations cancel <id>
```

## Options

- `--local`: Inspect this node only (also used by authenticated peers)
- `--node <id|hostname>`: Select one known mesh node
- `--source <source>`: Filter records by source (e.g. 'plugin-tasks', 'daemon')
- `--trigger <kind>`: Filter records by trigger kind 
- `--state <state>`: Filter records by observed state
- `--json`: Machine-readable output (default format)
- `--help, -h`: Show the help message

## Supported Sources

The CLI supports automations from these sources:

- `plugin-tasks`: Tasks defined by plugins
- `task-queue`: Queued durable tasks
- `research-queue`: Media research tasks  
- `daemon`: System daemons
- `workflows`: Autonomous workflows
- `composed-commands`: Composite commands
- `operating-system`: OS schedulers
- `agent-platforms`: Agent platforms

## Error Handling

Unsupported or failed sources are reported explicitly in the output. The CLI never returns empty results - failed sources include error details.

## Examples

List all automations across the mesh:

```bash
total-recall user-automations list
```

Check status of daemon automations on local node:

```bash
total-recall user-automations status --local --source daemon
```

Cancel a local task:

```bash 
total-recall user-automations cancel task-queue:abc123def456ghi789j0
```