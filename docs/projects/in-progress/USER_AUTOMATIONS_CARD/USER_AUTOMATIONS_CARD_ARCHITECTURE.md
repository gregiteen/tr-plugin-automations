# USER_AUTOMATIONS_CARD — Architecture

> **Project Prefix**: `USER_AUTOMATIONS_CARD`
> **Kanban State**: 🏗️ In Progress
> **Author**: Antigravity
> **Date**: 2026-11-05
> **Based on PRD**: `USER_AUTOMATIONS_CARD_PRD.md`

---

## 1. Web Component Topology
Custom element `<tr-automations-card>` registered in `ui/card.js`.

```
<tr-automations-card>
  ├── Shadow Root (mode: 'open')
  │     ├── Header: [Title "Automations", Version, Status Badge]
  │     ├── Navigation Tabs: [Scheduled, Nodes, Audit, Run]
  │     ├── Active Screen Surface: [Node List | Task Grid | Audit Findings]
  │     └── Action Footer: [Refresh Inventory, Filter by Node]
```

## 2. Host Communication Protocol
- Host execution via `this.host.run(subcommand, args)`:
  - `this.host.run('list', ['--json'])`: Returns full multi-node inventory JSON.
  - `this.host.run('status', ['--json'])`: Returns local daemon and scheduler status.
  - `this.host.run('run', [taskId, '--json'])`: Executes task.

## Focused operator blocks — 2026-11-08

Store focused SSSS blocks in `ui/chunks` and reuse the owner commands, selected-brain access policy and existing design. Bind only verified output pointers. Keep privileged and sensitive controls behind existing safeguards.

## Operation coverage — 2026-12-03

Add `ui/chunks/composed-command-schedule.md` (operations `schedule`, `run`, `unschedule`, `show`) and `ui/chunks/task-placement.md` (operations `place`, `list`). Both use the `ledger-note` and `ledger-label` components from `DESIGN.md` and the `automations` panel. Mutations stay behind the host's declared write effect and typed arguments. `manifest.spec.mjs` reads the block frontmatter and compares page-block operations with the manifest's subcommands.
