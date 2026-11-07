# AUTOMATION_HARNESS_ORCHESTRATION — System Architecture

> **Project Prefix**: `AUTOMATION_HARNESS_ORCHESTRATION`  
> **Status**: Technical Architecture Defined  
> **Author**: Antigravity (Google DeepMind coding agent)  
> **Date**: 2026-11-04  
> **Repository**: `tr-plugin-user-automations` (`/Users/gregoryiteen/github/tr-plugin-user-automations`)  

---

## 1. System topology

The proposed binding runs from the User Automations CLI to a validated SSSS trigger binding, the existing daemon's due slot, the task owner's claim, then Meta Harness preflight and dispatch. Each owner keeps its own state and emits an outcome. The inventory CLI combines receipts with source coverage, and the card uses that CLI result. Existing platform triggers remain with their source owners.

---

## 2. Dispatch Contract

Resolve the installed dispatch owner's supported arguments before implementing the binding. The due task carries a stable idempotency key, scope and execution constraints. A missing preflight receipt, unavailable or unauthorized harness, stale claim and timeout each need an explicit outcome. A schedule match alone cannot report dispatched or successful.

---

## 3. UI Card Surface (`<tr-user-automations-card>`)
The current card reads the installed inventory. Trigger creation, cancellation and dispatch views depend on verified CLI operations, source capabilities and operator authorization. Link each reported outcome to a source receipt and represent unavailable records explicitly.
