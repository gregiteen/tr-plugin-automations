# AUTOMATION_HARNESS_ORCHESTRATION — Development Plan

> **Project Prefix**: `AUTOMATION_HARNESS_ORCHESTRATION`  
> **Status**: Phased Plan Approved  
> **Author**: Antigravity (Google DeepMind coding agent)  
> **Date**: 2026-11-04  
> **Repository**: `tr-plugin-user-automations` (`/Users/gregoryiteen/github/tr-plugin-user-automations`)  

---

## Phase 1: Trigger bindings and persistence
- [ ] Task 1.1: Define and validate the SSSS trigger binding with stable identity, allowed source and scope.
- [ ] Task 1.2: Connect supported trigger kinds to existing daemon schedule and due-slot operations.
- [ ] Task 1.3: Verify idempotency, repeated slots, interrupted claims and denied writes in an isolated brain.

## Phase 2: Meta-Harness Dispatch Bridge
- [ ] Task 2.1: Bind owner dispatch with validated scope, context and receipt.
- [ ] Task 2.2: Test preflight failures, unavailable owners, budget limits and terminal outcomes.
- [ ] Task 2.3: Prove one actual scheduled dispatch and fresh output using an authorized test binding.

## Phase 3: CLI & Card Face Modernization
- [ ] Task 3.1: Declare and verify the actual trigger commands, effects and JSON failures.
- [ ] Task 3.2: Bind verified commands and receipts to the card, with accessible controls.
- [ ] Task 3.3: Verify owner tests, packed CLI behavior and live receipt linkage before card acceptance.
