# USER_AUTOMATIONS_CARD — Architecture

> **Project Prefix**: `USER_AUTOMATIONS_CARD`
> **Kanban State**: 🏗️ In Progress
> **Author**: Antigravity
> **Date**: 2026-10-25
> **Based on PRD**: `USER_AUTOMATIONS_CARD_PRD.md`

---

## 1. System Topology
The card component executes inside the Total Recall web application workbench via standard custom element lifecycles.

```
Host Application Workbench
  └── <tr-user-automations-card>
        ├── Screen Bar [`scheduled`, `nodes`, `audit`, `run`]
        ├── Active Screen Panel
        └── Status Footer & Action Controls
```

## 2. Screen State Machine
- **Active Screen:** `scheduled` (default on mount).
- **Available Screens:** `scheduled`, `nodes`, `audit`, `run`.
- **Transitions:** Tab click or keyboard arrow selection updates the internal state.

## 3. Token Hierarchy
- Surface backgrounds derive from `--surface-card`.
- Primary text derives from `--text-primary`.
- Accent highlights derive from `--accent-color`.
- Borders derive from `--border-subtle`.

## 4. Verification Contracts
- Unit tests verify screen transitions and component mounting behavior.
- Programmatic validator verifies zero card warnings across all checks.
