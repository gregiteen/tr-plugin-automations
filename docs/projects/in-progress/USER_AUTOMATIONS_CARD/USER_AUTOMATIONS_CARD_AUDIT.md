# USER_AUTOMATIONS_CARD — Audit

> **Project Prefix**: `USER_AUTOMATIONS_CARD`
> **Kanban State**: 🏗️ In Progress
> **Author**: Antigravity
> **Date**: 2026-11-05
> **Audit Status**: Complete
> **Audited commit**: 1538c69088a33cee2a6cdd0795e52fa6eee1fe40
> **Audited Repository**: This checkout

---

## 1. Scope and method
- **User Directive**: Eradicate fake/useless junk, ensure cards display authentic repository data from first principles, and establish dedicated 5-file project management plans per repository.
- **Repository Paths in Scope**:
  - `ui/card.js` (Web Component implementation)
  - `plugin.json` (Manifest declarations)
  - `cli.mjs` (CLI entry point)
  - `docs/projects/in-progress/USER_AUTOMATIONS_CARD/` (Project management suite)

## 2. Inventory & Key Findings
| Component | Status | Finding |
|---|---|---|
| Card Component | `ui/card.js` | Current element is `<tr-automations-card>`. Calls `decodeInventory(await this.invoke('list'))`. The earlier parser rejected trailing fetch logs. |
| Manifest | `plugin.json` | RENAME-01 sets the namespace to `automations`. |
| Real Automation Inventory | Earlier local inventory check | 5 mesh nodes discovered (`gregs-macbook-pro`, `chromebook`, `iphone`, `cloud`, `macmini.mesh.ultrachat.app`). 42 active scheduled tasks, plugin tasks, and launchd daemons reported. |

## 3. Specific Defects & Remediation
- **DEF-01 (Logger Collision)**: `parsePluginOutput` in Total Recall host was returning trailing `{ subsystem: 'throttled-fetch' }` line instead of the multi-node inventory JSON. Fixed by filtering logger records.
- **DEF-02 (Canonical Identity)**: RENAME-01 sets the card title to `Automations`.

## 4. Audit Conclusion & Next Steps

### Runtime surface, data and state, integrations

The card consumes installed inventory and coverage and can request a declared local cancellation. The source owners provide run receipts and task state. Platform inventory is explicitly unsupported where no authenticated source is available.

### Security and privacy, standing-rule conflicts

Hide queued payloads and credentials. Keep peer inventory read-only and restrict cancellation to the action proven by the task owner. A declaration, observed execution and successful outcome are distinct states.

### Quality baseline, debt and dead code, deploy and operations

The [owner audit](../ALL_AUTOMATIONS/ALL_AUTOMATIONS_AUDIT.md) records the 33-test isolated working-tree run, including 12 UI cases. Recheck the installed host parsing and actual capability/coverage outcomes before signing off the dashboard.

### Content and product fit, impact on the requested change, decisions

Retain the card project for interface work. The ALL_AUTOMATIONS tracker owns runtime, source, cancellation and packaging verification. It also owns evidence about actual automation runs.

### Findings register

| ID | Disposition |
| --- | --- |
| A-101 | Match card actions to the actual manifest and task-owner permissions. |
| A-102 | Confirm current host rendering from real inventory and explicit incomplete states. |

## Focused operator blocks — 2026-11-08

The installed catalog has 4 validated page blocks and covers every declared operation. The authenticated Global Brain dashboard runner completed the `list --local --json` local read with exit 0. More focused entries are needed for schedule inventory, run evidence, source scope and safe pending control. Live provider, privileged and remote operations remain separate acceptance checks.

## Operation coverage gap — 2026-12-03

A lesson review flagged an unresolved session finding. `node <plugin skill>/scripts/record.mjs . --home --json` at `0125992` reports 12 passes and one failure: `Operation coverage: schedule, run, unschedule, place`. `total-recall plugin chunks coverage --plugin automations --json` reports the same four names under `operations.missing` with 7 page blocks. The four operations joined the manifest after the 2026-11-08 block set, and no block was authored with them. The 2026-11-08 statement that every declared operation is covered was true for that manifest and is no longer current.

| ID | Finding | Evidence | Disposition |
| --- | --- | --- | --- |
| A-103 | `schedule`, `run` and `unschedule` have no page block. | `record.mjs --home`, `bindings.mjs` reply shapes | P1, author one block for the composed-command schedule workflow. |
| A-104 | `place` has no page block. | `record.mjs --home`, `place.mjs` reply shape | P1, author one block for selected-node task placement. |
| A-105 | No repository test fails when a declared operation lacks a page block. | `manifest.spec.mjs` | P2, add a coverage assertion beside the manifest tests. |

Verified output fields, read from the executable paths: `schedule` returns `ok`, `id`, `name`, `schedule` and `timezone`. `run` returns `ok`, `id`, `name` and `exit_code`, plus `error` and `stderr_tail` on failure. `unschedule` returns `ok`, `id`, `name` and `removed`. `place` returns `ok`, `plugin`, `node`, `off`, `changed` and, for each task, `command`, `schedule`, `before` and `after`.
