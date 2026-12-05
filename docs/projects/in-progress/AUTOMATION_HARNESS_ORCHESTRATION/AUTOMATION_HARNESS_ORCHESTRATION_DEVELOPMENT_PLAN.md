# AUTOMATION_HARNESS_ORCHESTRATION — Development Plan

> **Project Prefix**: `AUTOMATION_HARNESS_ORCHESTRATION`  
> **Status**: Phased Plan Approved  
> **Author**: Antigravity (Google DeepMind coding agent)  
> **Date**: 2026-11-04  
> **Repository**: This checkout  

---

## Phase 1: Trigger bindings and persistence
- [ ] Task 1.1: Define and validate the SSSS trigger binding with stable identity, allowed source and scope.
- [ ] Task 1.2: Connect supported trigger kinds to existing daemon schedule and due-slot operations.
- [ ] Task 1.3: Verify idempotency, repeated slots, interrupted claims and denied writes in an isolated brain.

## Phase 2: Metaharness Dispatch Bridge
- [ ] Task 2.1: Bind owner dispatch with validated scope, context and receipt.
- [ ] Task 2.2: Test preflight failures, unavailable owners, budget limits and terminal outcomes.
- [ ] Task 2.3: Prove one actual scheduled dispatch and fresh output using an authorized test binding.

## Phase 3: CLI & Card Face Modernization
- [ ] Task 3.1: Declare and verify the actual trigger commands, effects and JSON failures.
- [ ] Task 3.2: Bind verified commands and receipts to the card, with accessible controls.
- [ ] Task 3.3: Verify owner tests, packed CLI behavior and live receipt linkage before card acceptance.

---

## Agent-train workflow plan (2026-12-04)

Requirements: AT-FR-1 to AT-FR-10 in the PRD. Phases map to the existing Phase 1 (trigger bindings) and Phase 2 (real scheduled run). Any separate implementation or enabled recurring schedule needs its own scoped acceptance. Each task runs on the sanctioned test node in an isolated brain.

### AT-1 Tag contract and observer (Phase 1)
- [ ] AT-1.1 Define typed tags: handoff, return time, blocker, completion. Add the agent-facing instruction text. Accept: schema tests, instruction renders for an enrolled agent.
- [ ] AT-1.2 Observer reads only the expected assistant turn of an authorized workflow. Accept: unauthorized tag, quoted tag, tool output tag and file tag are all rejected with a logged reason.
- [ ] AT-1.3 Replay-safe identity. Accept: a duplicate tag creates no second event.

### AT-2 Handoff persistence (Phase 1)
- [ ] AT-2.1 Persist the handoff at turn close with every field in AT-FR-3. Accept: a record with a missing field is refused. Restart keeps the record.
- [ ] AT-2.2 Supersede and cancel. Accept: reschedule supersedes only the current pending wakeup. A terminal turn cancels outstanding ones. Other handoffs are untouched.
- [ ] AT-2.3 Bind the record to the daemon due slot (A-101). Accept: repeated slots and interrupted claims produce one due task.

### AT-3 Due-time recheck and claim (Phase 1)
- [ ] AT-3.1 Concurrent claim. Accept: two claimants yield one winner.
- [ ] AT-3.2 Recheck permissions, readiness, active work and stale or cancelled records. Accept: a stale handoff, a no-ready target and an active worker each set a visible held or blocked state and send no wake.

### AT-4 Fresh capsule (Phase 2 prerequisite)
- [ ] AT-4.1 Compile a custom capsule for the exact task and scopes. Accept: capsule evidence is newer than the handoff, and mandatory ACK rules are present.

### AT-5 Managed wake and verification (Phase 2)
- [ ] AT-5.1 Resolve the Metaharness launch contract with the installed owner (A-110). Accept: the recorded supported arguments come from the installed CLI help and a run.
- [ ] AT-5.2 Wake through managed execution with the latest handoff and scoped evidence. Accept: one real scheduled run in an authorized test binding, with a session receipt.
- [ ] AT-5.3 Distinguish reminder from started. Accept: a reminder alone never sets started.
- [ ] AT-5.4 Handoff acknowledgement. Accept: the woken agent acknowledges the handoff and the receipt links it.

### AT-6 Status, notification and recovery (Phase 2)
- [ ] AT-6.1 Expose scheduled, started, held, done, blocked in the CLI with `--json`. Accept: each state is reachable in tests.
- [ ] AT-6.2 Notify operator-selected mesh targets and VibeBrain Remote with an idempotency key. Accept: a retry sends no duplicate. An offline device is recorded and delivered once it returns.
- [ ] AT-6.3 Delivery and read failures, capacity and quotas stay visible and recoverable. Accept: each failure has a state and a retry path.

### AT-7 Context stats (coordinate with the Context owner)
- [ ] AT-7.1 Extend baselines with the AT-FR-9 fields. Accept: two runs compare field by field.
- [ ] AT-7.2 Optional controls for evidence depth and scope only, measure and report only. Accept: no other control exists.
- [ ] AT-7.3 Baseline from the t1 reproduction, not the stale Mini numbers. Accept: the report names its baseline source.

### AT-8 Composable CLI (AT-FR-10)
- [ ] AT-8.1 On-demand recipes inventory. Accept: lists the registered recipes and runs none.
- [ ] AT-8.2 Previewable 100X shortcut. Accept: preview prints the command and scope. Executing requires an explicit flag. No fan-out and no quota spend before OD-100X is decided.

### Open decisions
- OD-100X: meaning of the 100X shortcut. Owner: Greg with the Metaharness owner.
- A-110: the launch contract for a managed wake.

### Acceptance matrix (AT-FR-8)
Restart: AT-2.1. Duplicate tag: AT-1.3. Reschedule: AT-2.2. Concurrent claim: AT-3.1. Unauthorized tag: AT-1.2. Stale handoff: AT-3.2. No-ready target: AT-3.2. Offline device: AT-6.2. Handoff acknowledgement: AT-5.4. Fresh capsule evidence: AT-4.1.
