---
type: ui-chunk:chunk
plugin: automations
id: task-placement
title: Place a plugin's selected-node tasks
description: Choose the mesh node that runs a plugin's selected-node scheduled tasks, or remove the placement, and review each task's node before and after.
timestamp: "2026-12-03T17:49:00Z"
intents: [choose which mesh node runs a scheduled plugin task, move a selected-node task to another node, remove a task placement]
surfaces: [page]
panel: automations
operations: [place, list]
data:
  - place:/ok
  - place:/plugin
  - place:/node
  - place:/off
  - place:/tasks/0/command
  - place:/tasks/0/schedule
  - place:/tasks/0/before
  - place:/tasks/0/after
  - place:/changed/0
  - list:/nodes/0/hostname
  - list:/nodes/0/online
  - list:/nodes/0/automations/0/plugin_id
  - list:/nodes/0/automations/0/placement
  - list:/nodes/0/automations/0/runner_available
---
<section data-design-component="ledger-note" aria-label="Place a plugin's selected-node tasks">
  <p data-design-component="ledger-label">Placement</p>
  <h2>Place a plugin's selected-node tasks</h2>
  <p>A selected-node task runs only on the mesh node its plugin record names. Give the plugin and a recorded mesh hostname, or this machine, to place every selected-node task. Name one task command to place that task alone.</p>
  <p>The reply lists each task with its node before and after, and the tasks that changed. Removing the placement leaves the tasks unplaced, and an unplaced task runs on no node.</p>
  <p>A placement is a declaration. Check the ledger for the chosen node's runner availability and the next observed run.</p>
</section>
