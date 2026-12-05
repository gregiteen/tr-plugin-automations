# AUTOMATION_HARNESS_ORCHESTRATION — System Architecture

> **Project Prefix**: `AUTOMATION_HARNESS_ORCHESTRATION`  
> **Status**: Technical Architecture Defined  
> **Author**: Antigravity (Google DeepMind coding agent)  
> **Date**: 2026-11-04  
> **Repository**: This checkout  

---

## 1. System topology

The proposed binding runs from the Automations CLI to a validated SSSS trigger binding, the existing daemon's due slot, the task owner's claim, then Metaharness preflight and dispatch. Each owner keeps its own state and emits an outcome. The inventory CLI combines receipts with source coverage, and the card uses that CLI result. Existing platform triggers remain with their source owners.

---

## 2. Dispatch Contract

Resolve the installed dispatch owner's supported arguments before implementing the binding. The due task carries a stable idempotency key, scope and execution constraints. A missing preflight receipt, unavailable or unauthorized harness, stale claim and timeout each need an explicit outcome. A schedule match alone cannot report dispatched or successful.

---

## 3. UI Card Surface (`<tr-automations-card>`)
The current card reads the installed inventory. Trigger creation, cancellation and dispatch views depend on verified CLI operations, source capabilities and operator authorization. Link each reported outcome to a source receipt and represent unavailable records explicitly.

---

## 4. Agent-train workflow architecture (2026-12-04)

### Flow

1. **Observe.** Enrolled agents get an instruction that their agent-authored turn output is observed and that they write typed tags. An observer reads only the expected assistant turn of an authorized workflow. A tag found in file or tool output, a quote or a copied directive is rejected and logged as unauthorized.
2. **Validate.** The tag is checked against its schema, workflow authorization, the turn identity and the tracker item. Valid tags become events with a replay-safe identity, derived from workflow, turn and tag content. A duplicate identity is a no-op.
3. **Persist at turn close.** The handoff record holds the one-shot UTC due time, chosen time zone, agent or successor role, workspace, tracker item, evidence references, permissions and the identity. It is stored through validated SSSS operations (the A-101 binding). The existing daemon owns due-slot evaluation.
4. **Supersede.** A reschedule or cancel tag supersedes only the current pending wakeup for that handoff. A terminal turn cancels the outstanding wakeups. Superseded and cancelled records stay as history.
5. **Due.** The daemon due slot yields a task claim. A compare-and-set claim lets only one claimant proceed. Automations rechecks permissions, readiness, active work and stale or cancelled state. A failed recheck sets held or blocked and sends no wake.
6. **Capsule.** The Context owner compiles a fresh custom capsule for the exact task and scopes. Mandatory ACK rules always survive trimming.
7. **Wake.** Managed Metaharness execution starts the agent with the latest handoff and scoped evidence. The launch contract is resolved with the installed owner first (A-110). Automations never selects harness or model.
8. **Verify and notify.** The started state is set only after a verified session. A sent reminder is a separate, weaker state. Notifications go to operator-selected mesh targets and VibeBrain Remote through the existing preferences and notifications, keyed by an idempotency key. Failures stay visible and retryable.

### State model

scheduled, started, held, done, blocked. Reminder-sent is recorded as a delivery fact and does not move a handoff to started.

### Context-stats extension

Per run, record: section sizes, rule and skill coverage, profile, fingerprint, tokenizer or approximation, build latency, delivery latency, delivered payload and outcome. Optional controls cover evidence depth and scope only. This is measure and report only. Add it to the existing baselines through the Context owner and compare against the t1 reproduced baseline.

### Composable CLI

An on-demand recipes inventory and a previewable 100X Metaharness shortcut. Preview prints the resolved command and scope and runs nothing. OD-100X is open.

### Ownership

Automations owns tag handling, handoff records and due rechecks. The daemon owns schedule evaluation. The Context owner owns capsule compilation and stats. Metaharness owns execution. The notifications owner owns delivery channels. Composable CLI owns command definitions.
