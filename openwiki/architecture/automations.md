---
type: automation
title: Automations Architecture
description: Overview of automation sources, triggers, states, and outcomes across the Total Recall mesh.
tags: [automation, scheduling, workflows, triggers, plugin-integration]
sources:
  - id: openwiki-source-1c790bd316e3cc571bf0425a
    resource: repo://adapters.mjs
  - id: openwiki-source-23775c3de52f3ab95a13cb8b
    resource: repo://README.md
generated: { by: "openwiki/0.7.3", at: "2026-11-07T21:36:49.071Z" }
verified:
  - by: openwiki/0.7.3
    at: 2026-11-12T21:01:57.241Z
---

# Automations Architecture

The Automations system in **Total Recall** provides a unified framework for managing and monitoring automated tasks across the mesh. It integrates with various sources, including plugin schedules, durable tasks, research queues, daemon maintenance, and operating system automation definitions.

## Key Responsibilities

1. **Inventory Management**: Collects and reports on automation sources across the mesh, including:
   - Plugin schedules
   - Durable tasks
   - Research queue work
   - Daemon maintenance and watchers
   - SSSS workflow and trigger declarations
   - Composed commands
   - Operating system automation declarations (e.g., launchd, systemd, crontab)

   Example:
   ```bash
   total-recall automations list --json
   total-recall automations show <automation-id>
   ```

2. **Scheduling**: Executes scheduled tasks declared by plugins. Core scheduling is delegated to plugin-managed tasks, with no central scheduler.
   Example:
   ```javascript
   export function scheduledTasks(plugins = [], ctx = { node_id: 'local' }) {
     return plugins.flatMap(plugin =>
       (Array.isArray(plugin.tasks) ? plugin.tasks : []).map(task =>
         automation(ctx, 'plugin-tasks', `${plugin.id}:${task.command}`, {
           name: task.intent || `${plugin.name || plugin.id} · ${task.command}`,
           schedule: task.schedule,
           placement: task.placement || 'per-node',
         })
       )
     );
   }
   ```

3. **Trigger Management**: Handles various triggers such as cron schedules, intervals, file changes, and system events.
   Example:
   ```javascript
   export async function operatingSystem(ctx) {
     const records = [];
     if (ctx.platform === 'darwin') {
       const jobs = fs.readdirSync('/Library/LaunchAgents')
         .filter(item => item.isFile() && item.name.endsWith('.plist'));
       for (const job of jobs) {
         records.push(automation(ctx, 'operating-system', job, {
           trigger: { kind: 'cron', summary: 'System timer' },
           state: 'loaded',
         }));
       }
     }
     return { records };
   }
   ```

4. **State Tracking**: Tracks the state and outcomes of automations, including enabled/disabled status, last run times, and exit codes.
   Example:
   ```javascript
   export function automation(ctx, source, key, data) {
     return {
       id: recordId(ctx.node_id, source, key),
       node_id: ctx.node_id,
       source,
       name: key,
       state: 'unknown',
       last_run: null,
       ...data,
     };
   }
   ```

5. **Cancellation**: Supports task cancellation for pending local durable tasks.
   Example:
   ```bash
   total-recall automations cancel <local-task-id>
   ```

## Sources and Adapters

Automations integrates with the following sources via adapters:
- **Plugin Tasks**: Tasks declared in plugin manifests.
- **Task Queue**: Local durable tasks.
- **Research Queue**: Research-related tasks.
- **Daemon**: Maintenance and watchers.
- **Workflows**: SSSS workflow and trigger declarations.
- **Composed Commands**: Reusable commands.
- **Operating System**: Definitions such as launchd, systemd, and crontab.
- **Agent Platforms**: External automation providers.

Example adapter usage:
```javascript
export const SOURCES = Object.freeze([
  'plugin-tasks',
  'task-queue',
  'research-queue',
  'daemon',
  'workflows',
  'composed-commands',
  'operating-system',
  'agent-platforms',
]);
```

## Lifecycle and Outcomes

Automations lifecycle includes:
- **Declaration**: Sources declare automations and their triggers.
- **Execution**: Scheduled tasks are executed based on their triggers.
- **Monitoring**: Outcomes are tracked and reported.

Example lifecycle tracking:
```javascript
export async function boundedCommand(file, args, options = {}) {
  try {
    const result = await exec(file, args, options);
    return result.stdout;
  } catch (error) {
    throw new Error(`${file} inventory failed (${error.killed ? 'timeout' : error.code || 'error'})`);
  }
}
```

## Related Pages
<!-- openwiki: broken internal link [../architecture/cli.md] file "../architecture/cli.md" does not exist. Fix the href or restore the target, then delete this comment. -->
- [CLI Architecture](../architecture/cli.md)
- [Scheduler Architecture](../architecture/scheduler.md)
<!-- openwiki: broken internal link [../workflows/inventory.md] file "../workflows/inventory.md" does not exist. Fix the href or restore the target, then delete this comment. -->
- [Workflow Inventory](../workflows/inventory.md)
