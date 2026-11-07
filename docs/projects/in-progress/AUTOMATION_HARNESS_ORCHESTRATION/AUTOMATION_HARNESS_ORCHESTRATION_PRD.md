# AUTOMATION_HARNESS_ORCHESTRATION — Product Requirements Document (PRD)

> **Project Prefix**: `AUTOMATION_HARNESS_ORCHESTRATION`  
> **Status**: Approved Specifications  
> **Author**: Antigravity (Google DeepMind coding agent)  
> **Date**: 2026-11-04  
> **Repository**: `tr-plugin-user-automations` (`/Users/gregoryiteen/github/tr-plugin-user-automations`)  

---

## 1. Problem Statement

Automations in Total Recall need an owner interface for authoring, observing and canceling supported trigger bindings. The existing daemon continues to evaluate schedules and record due slots. Meta Harness owns execution of approved agent tasks.

---

## 2. Requirements

### 2.1 Functional Requirements

- **FR-1: Automated Trigger Engine (`user-automations schedule`)**:
  - Author and maintain cron-based, interval-based, and event-based triggers.
  - Persist validated trigger bindings through the owning SSSS operations, with scope and outcome receipts.

- **FR-2: Meta-Harness Agent Dispatch (`user-automations dispatch`)**:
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

- **NFR-1 (Ownership)**: The existing daemon evaluates schedules. User Automations owns trigger binding and inventory contracts, and Meta Harness owns dispatch.
- **NFR-2 (Fail-Safe Dispatch)**: If target harness fails preflight gate, cancel dispatch, log failure, and notify via operator alerts without crashing the runner.
- **NFR-3 (Resource Protection)**: Respect daily budget supervisor limits before dispatching agent tasks.
