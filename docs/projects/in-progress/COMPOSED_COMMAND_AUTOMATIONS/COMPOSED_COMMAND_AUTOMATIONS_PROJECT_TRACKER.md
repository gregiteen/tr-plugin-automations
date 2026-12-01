# COMPOSED_COMMAND_AUTOMATIONS — Project tracker

> **Project Prefix**: `COMPOSED_COMMAND_AUTOMATIONS`
> **Kanban State**: In Progress
> **Author**: Codex
> **Date**: 2026-11-29
> **Based on audit**: [COMPOSED_COMMAND_AUTOMATIONS_AUDIT.md](COMPOSED_COMMAND_AUTOMATIONS_AUDIT.md) (Complete)

## ✅ Phase 0 — Audit

- [x] Inspect both CLI ownership paths and reproduce the baseline test timeout.

## ⏳ Phase 1 — Integration

- [x] Register reusable commands as Automations bindings.
- [x] Reuse daemon scheduling and expose observed runs in inventory.
- [x] Verify command ownership, scope, updates and removal.

## ⏳ Phase 2 — Verification

- [x] Run the owner test suite and configured quality gate.
- [x] Bind and verify the iiiii handbook refresh in Total Recall.
- [/] Repair Jobs command lookup and verify the released runner's failure reporting.

## Action Log

| Timestamp (UTC) | Actor | Action | Outcome | Evidence |
| --- | --- | --- | --- | --- |
| 2026-11-30T03:05:49Z | Codex | Acknowledge preflight, inspect existing owner surfaces and run baseline tests | Missing binding confirmed. One pre-existing activation fixture timed out at both 10 and 30 seconds. | [Audit](COMPOSED_COMMAND_AUTOMATIONS_AUDIT.md) |
| 2026-11-30T03:16:20Z | Codex | Verify the Mac mini daemon runs the composed handbook refresh | Success, exit 0, binding `binding-115a0be76228cb72c5b0`, local slot `2026-11-29T20:15` | `total-recall automations show plugin-tasks:8a6a0c0295c2e3482664 --local` |
| 2026-11-30T03:17:11Z | Codex | Leave the handbook on its weekly cron and run the full owner gate | Monday 09:00 America/Denver with the success receipt preserved. Both quality checks passed. | `total-recall code-quality run --tier full` |
| 2026-11-30T03:27:00Z | Codex | Verify the CLI dispatch target before running a pinned command | The active handbook still runs successfully. The full plugin gate passed, and `origin/main` contains `391ce1a`. | `total-recall automations run iiiii-wiki-refresh` |
| 2026-12-01T21:49Z | Codex | Read the scheduled failure receipt and compare lookup in the workspace with lookup under the daemon's state path | Home-directory invocation reproduced the lookup failure. Workspace invocation now exits 0. The scheduled receipt establishes a pre-launch failure. | `automations show plugin-tasks:287dfcdae91edbce5900 --local --receipt`, `automations run binding-d507d44c00940b861dbd` |
| 2026-12-01T21:57Z | Codex | Fix store ownership in Composable CLI 0.4.4 and implement bounded stderr receipts in Automations 1.4.8 | Composable CLI passed 98 tests, was tagged and linked on the Mini, and the Jobs binding by ID exited 0 from home. The Automations gate initially found three stale assertions in concurrent changes. The serial rerun passed after those fixtures were updated. | Composable CLI `4eed896`, both owner gate reports, Automations package dry run |
