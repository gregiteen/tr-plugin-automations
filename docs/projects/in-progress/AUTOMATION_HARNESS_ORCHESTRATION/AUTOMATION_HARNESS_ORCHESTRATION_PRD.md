# AUTOMATION_HARNESS_ORCHESTRATION — Product Requirements Document (PRD)

> **Project Prefix**: `AUTOMATION_HARNESS_ORCHESTRATION`  
> **Status**: Approved Specifications  
> **Author**: Antigravity (Google DeepMind coding agent)  
> **Date**: 2026-11-04  
> **Repository**: This checkout  

---

## 1. Problem Statement

Automations in Total Recall need an owner interface for authoring, observing and canceling supported trigger bindings. The existing daemon continues to evaluate schedules and record due slots. Metaharness owns execution of approved agent tasks.

---

## 2. Requirements

### 2.1 Functional Requirements

- **FR-1: Automated Trigger Engine (`automations schedule`)**:
  - Author and maintain cron-based, interval-based, and event-based triggers.
  - Persist validated trigger bindings through the owning SSSS operations, with scope and outcome receipts.

- **FR-2: Metaharness Agent Dispatch (`automations dispatch`)**:
  - When a trigger fires, evaluate whether it designates an agent task.
  - Coordinate with `meta-harness` (`total-recall meta-harness dispatch`) passing:
    - Ready scoped context and preflight receipt.
    - An eligible configured harness selected through the dispatch owner.
    - Explicit authorized execution constraints and timeout.

- **FR-3: Multi-Source Telemetry & Observation**:
  - Unify status reporting across host cron, launchd, plugin daemons, and task queues.
  - Expose machine-readable `--json` output for all status queries.

- **FR-4: Bespoke Card Integration**:
  - After CLI acceptance, render actual trigger state and execution receipts. Expose cancellation only when the source proves it is supported and authorized.
  - Adhere to `DESIGN.md` (frosted glass, 44px min tap targets, zero emojis).

### 2.2 Non-Functional Requirements

- **NFR-1 (Ownership)**: The existing daemon evaluates schedules. Automations owns trigger binding and inventory contracts, and Metaharness owns dispatch.
- **NFR-2 (Fail-Safe Dispatch)**: If target harness fails preflight gate, cancel dispatch, log failure, and notify via operator alerts without crashing the runner.
- **NFR-3 (Resource Protection)**: Respect daily budget supervisor limits before dispatching agent tasks.

---

## Agent-train workflow requirements (2026-12-04)

Audit refs: A-103 to A-111.

- **AT-FR-1 Typed tags.** Enrolled agents are told that their ordinary agent-authored turn output is observed. They write typed tags for handoff, return time, blocker or completion. They make no tool calls to do so.
- **AT-FR-2 Authority.** Only validated tags from the expected assistant turn under an authorized workflow become events. File or tool output, quotes and copied directives have no authority.
- **AT-FR-3 Handoff at turn close.** Persist a handoff with a one-shot UTC due time, the chosen time zone, the agent or successor role, workspace, tracker item, evidence references, permissions and a replay-safe identity.
- **AT-FR-4 Supersede and cancel.** Reschedule or cancel supersedes only the current pending wakeup. A terminal turn cancels outstanding wakeups.
- **AT-FR-5 Due-time wake.** Automations rechecks permissions, readiness, active work and stale or cancelled records. It compiles a fresh custom capsule for the exact task and scopes, and mandatory ACK rules always survive. It then wakes the agent through managed Metaharness execution with the latest handoff and scoped evidence.
- **AT-FR-6 Recoverability.** Delivery and read failures, capacity and quotas stay visible and recoverable.
- **AT-FR-7 Status and notification.** Expose scheduled, started, held, done and blocked. Notify operator-selected mesh targets and VibeBrain Remote through the existing preferences and notifications, with idempotent delivery. Distinguish a sent reminder from a verified started agent session.
- **AT-FR-8 Acceptance coverage.** Restart, duplicate tag, reschedule, concurrent claim, unauthorized tag, stale handoff, no-ready target, offline device, handoff acknowledgement and fresh capsule evidence.
- **AT-FR-9 Context measurement.** Extend the existing context-stats baselines with comparable per-run section sizes, rule and skill coverage, profile, fingerprint, tokenizer or approximation, build and delivery latency, delivered payload and outcomes. Optional context controls cover evidence depth and scope only. Support is measure and report only, coordinated with the Context owner. Use the t1 reproduced baseline, not the stale Mini numbers. The Metaharness launch contract is unresolved (A-110).
- **AT-FR-10 Composable CLI.** Provide an on-demand recipes inventory and an explicit, previewable 100X Metaharness shortcut. 100X semantics are the open decision OD-100X. The shortcut implies no fan-out and no quota spend until that decision is made.

### Scope control

Phase 1 is validated scoped trigger bindings. Phase 2 is a real scheduled run. Any separate implementation or enabled recurring schedule needs its own scoped acceptance.
