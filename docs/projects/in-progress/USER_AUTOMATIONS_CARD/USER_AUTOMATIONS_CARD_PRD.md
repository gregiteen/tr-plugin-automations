# USER_AUTOMATIONS_CARD — PRD

> **Project Prefix**: `USER_AUTOMATIONS_CARD`
> **Kanban State**: 🏗️ In Progress
> **Author**: Antigravity
> **Date**: 2026-11-05
> **Based on Audit**: `USER_AUTOMATIONS_CARD_AUDIT.md` (Complete)

---

## 1. Product Objective
Deliver an authentic, purpose-built card interface for `tr-plugin-user-automations` (User Automations). The card must load real cross-node automations, display scheduled tasks across the mesh, and expose interactive execution controls without terminal dumps.

## 2. Requirements

### REQ-NAME: Canonical Identity
- Title: `User Automations` · v1.0.3
- Subtitle: `Cross-Node Scheduled Tasks & Daemon Mesh`

### REQ-DATA: Authentic Multi-Node Inventory
- On mount, invoke `list` via `this.host.run('list', ['--json'])`.
- Parse multi-node inventory without failure from trailing fetch logs.
- Display mesh nodes count, scheduled automations count, and run statuses.

### REQ-ACTIONS: Task Inspection & Run Trigger
- Screen tabs: `Scheduled`, `Nodes`, `Audit`, `Run`.
- Direct execution control for operator-initiated task runs.
