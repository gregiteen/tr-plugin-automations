# AUTOMATION_HARNESS_ORCHESTRATION — Architectural Audit

> **Project Prefix**: `AUTOMATION_HARNESS_ORCHESTRATION`  
> **Audit Status**: Complete for the source and local baseline
> **Audited commit**: 1538c69088a33cee2a6cdd0795e52fa6eee1fe40
> **Author**: Antigravity (Google DeepMind coding agent)  
> **Date**: 2026-11-04  
> **Repository**: `tr-plugin-user-automations` (`/Users/gregoryiteen/github/tr-plugin-user-automations`)  

---

## 1. Scope and method

Total Recall adheres strictly to the Unix philosophy and a plugin-first substrate model. In accordance with system design principles (Greg, 2026-10-13):
- Total Recall Core is strictly the Grey-Matter memory vault, grey-matter VFS, and minimal event bus.
- User Automations owns inventory and the proposed trigger-binding interface. The current daemon evaluates schedules, the task owner owns task state, and Meta Harness owns agent dispatch.
- The 2026-11-05 source review covers the owner working tree, declared operations, and the existing catalog schedule. [Owner baseline and source hashes](../ALL_AUTOMATIONS/ALL_AUTOMATIONS_AUDIT.md#cli-and-adapter-reassessment-2026-11-05)
- **`meta-harness` is the execution substrate**: owning agent runtime adapters (`agy`, `claude`, `codex`, `hermes`, `dsh`).

This audit establishes the boundaries, evaluates existing adapters, and defines how `user-automations` dispatches triggered work to `meta-harness`.

---

## 2. Current State Inventory

### 2.1 Existing Adapter Sources
`tr-plugin-user-automations` currently scans 8 distinct automation sources (`adapters.mjs`):
1. `plugin-tasks`: Scheduled plugin tasks and daemons.
2. `task-queue`: Local grey-matter markdown task queue (`scheduler/queue/`).
3. `research-queue`: Background research and gap-filling agenda.
4. `daemon`: Long-running background processes and watchers.
5. `workflows`: Multi-step automation DAGs.
6. `composed-commands`: Custom verbs authored via `command create`.
7. `operating-system`: Host cron jobs, launchd daemons, and systemd timers.
8. `agent-platforms`: Remote and headless agent loops.

### 2.2 Architectural Gap: Agent Harness Execution Pipeline
`user-automations` lists source records and can request cancellation of eligible local durable tasks. Its current CLI has no general trigger binding or harness dispatch action. The daily catalog task is an existing daemon schedule and needs a source-owned execution receipt to establish a successful refresh.

---

## 3. Boundary Definitions

| Responsibility | Owning Component | Interface |
|---|---|---|
| Memory, VFS, Context Capsule | **Total Recall Core** | `total-recall context`, `recall`, `remember` |
| Automation inventory and proposed trigger bindings | **`tr-plugin-user-automations`** | Current `list`, `status`, `show` and local `cancel`. Trigger commands remain planned. |
| Schedule evaluation, due-slot receipts and task state | **Existing Total Recall daemon and task owner** | Daemon scheduling and task envelopes. |
| Agent Binaries, Adapters, Preflight Gates, Execution | **`tr-plugin-meta-harness`** | `total-recall meta-harness dispatch\|runtime` |
| Node Discovery & Remote Transport | **`tr-plugin-mesh`** | `total-recall mesh exec\|ssh` |

---

## 4. Remediation Scope

1. Implement `dispatch-agent` bridge inside `tr-plugin-user-automations`.
2. Support cron and interval triggers that fire autonomous agent prompts via `meta-harness`.
3. Provide live execution telemetry back to the `<tr-user-automations-card>` component.
4. Reuse the existing daemon and durable task owner. Verify schedule declaration, actual dispatch, and resulting receipt independently. [Owner audit findings A-014–A-016](../ALL_AUTOMATIONS/ALL_AUTOMATIONS_AUDIT.md#cli-and-adapter-reassessment-2026-11-05)

### Runtime surface, data and state, integrations

The current plugin provides inventory, status, record detail and local cancellation. The proposed binding must use validated SSSS operations, the existing daemon scheduler and Meta Harness's authorized dispatch contract.

### Security and privacy, standing-rule conflicts

Enforce scope and a ready context before claiming a task. Bound time and budget in the dispatch owner. A duplicate daemon or a made-up receipt conflicts with the standing runtime and real-data requirements.

### Quality baseline, debt and dead code, deploy and operations

The linked 33-test owner baseline covers inventory, CLI and injected adapters. It leaves new trigger execution open. Verify a real daemon dispatch in an authorized test binding, plus skipped, failed and unavailable outcomes, before proposing a release.

### Content and product fit, impact on the requested change, decisions

Keep declaration, observed dispatch and result separate in the CLI and card. Build on the existing daemon. Require independently verified host scope and dispatch capability before enabling a trigger.

### Findings register

| ID | Disposition |
| --- | --- |
| A-101 | Define and verify actual trigger bindings and dispatch outcomes through their owners. |
| A-102 | Verify the daily catalog's daemon receipt and output freshness. |
