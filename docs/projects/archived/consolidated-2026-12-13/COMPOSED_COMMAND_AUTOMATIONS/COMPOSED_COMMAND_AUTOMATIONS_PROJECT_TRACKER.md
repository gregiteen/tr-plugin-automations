# COMPOSED_COMMAND_AUTOMATIONS — Project tracker

> **Project Prefix**: `COMPOSED_COMMAND_AUTOMATIONS`
> **Kanban State**: 🏗️ In Progress
> **Author**: Codex
> **Date**: 2026-11-29
> **Based on audit**: [COMPOSED_COMMAND_AUTOMATIONS_AUDIT.md](COMPOSED_COMMAND_AUTOMATIONS_AUDIT.md) (Complete)

## ✅ Phase 0 — Audit

- [x] Inspect both CLI ownership paths and reproduce the baseline test timeout.

## December 5 composed automation failures — calendar briefings and Logic backup

- [ ] **Calendar briefings.** Preserve the 19:00 recovery receipt, diagnose the earlier exit, and verify that a real failing stage appears in a redacted scheduler receipt.
- [ ] **Logic backup.** Diagnose incomplete JSON and the earlier Drive verification failure. Verify one scheduled backup end to end before declaring recovery.
- [ ] **Scheduled repair handoff.** Persist failure provenance before sending the alert, make dynamic bindings verifiable, and prove one real eligible failure reaches a single repair job with a terminal receipt.

## ✅ Phase 1 — Integration

- [x] Register reusable commands as Automations bindings.
- [x] Reuse daemon scheduling and expose observed runs in inventory.
- [x] Verify command ownership, scope, updates and removal.

## ✅ Phase 2 — Verification

- [x] Run the owner test suite and configured quality gate.
- [x] Bind and verify the iiiii handbook refresh in Total Recall.
- [x] Repair Jobs command lookup and verify the released runner's failure reporting.
- [x] Replace the Jobs command's interactive Mesh transport and verify the re-approved binding.

## Action Log

| Timestamp (UTC) | Actor | Action | Outcome | Evidence |
| --- | --- | --- | --- | --- |
| 2026-11-30T03:05:49Z | Codex | Acknowledge preflight, inspect existing owner surfaces and run baseline tests | Missing binding confirmed. One pre-existing activation fixture timed out at both 10 and 30 seconds. | [Audit](COMPOSED_COMMAND_AUTOMATIONS_AUDIT.md) |
| 2026-11-30T03:16:20Z | Codex | Verify the Mac mini daemon runs the composed handbook refresh | Success, exit 0, binding `binding-115a0be76228cb72c5b0`, local slot `2026-11-29T20:15` | `total-recall automations show plugin-tasks:8a6a0c0295c2e3482664 --local` |
| 2026-11-30T03:17:11Z | Codex | Leave the handbook on its weekly cron and run the full owner gate | Monday 09:00 America/Denver with the success receipt preserved. Both quality checks passed. | `total-recall code-quality run --tier full` |
| 2026-11-30T03:27:00Z | Codex | Verify the CLI dispatch target before running a pinned command | The active handbook still runs successfully. The full plugin gate passed, and `origin/main` contains `391ce1a`. | `total-recall automations run iiiii-wiki-refresh` |
| 2026-12-01T21:49Z | Codex | Read the scheduled failure receipt and compare lookup in the workspace with lookup under the daemon's state path | Home-directory invocation reproduced the lookup failure. Workspace invocation now exits 0. The scheduled receipt establishes a pre-launch failure. | `automations show plugin-tasks:287dfcdae91edbce5900 --local --receipt`, `automations run binding-d507d44c00940b861dbd` |
| 2026-12-01T21:57Z | Codex | Fix store ownership in Composable CLI 0.4.4 and implement bounded stderr receipts in Automations 1.4.8 | Composable CLI passed 98 tests, was tagged and linked on the Mini, and the Jobs binding by ID exited 0 from home. The Automations gate initially found three stale assertions in concurrent changes. The serial rerun passed after those fixtures were updated. | Composable CLI `4eed896`, both owner gate reports, Automations package dry run |
| 2026-12-01T21:59Z | Codex | Verify Automations release and the original binding on the Mini | The full gate passed 140 tests. Git tag `v1.4.8` points to `73a48c6`. The local installer compiled surfaces successfully. From the portfolio checkout, `total-recall automations run jobs-market-brief` returned `ok:true`, binding `binding-d507d44c00940b861dbd`, and process exit 0. The original schedule remains `30 8 * * *` America/Denver. | Remote tag, installer receipt, live CLI at 21:59:06Z, Total Recall fact `fact-8a301497-27a0-4723-9799-37ddbd01b222` |
| 2026-12-01T22:00Z | Codex | Recheck the released runner from the Mini home directory | Exit 1 with the new stderr tail. Mesh killed the noninteractive `ssh` call at 30 seconds. The portfolio workspace rerun was faster and succeeded. | Failure JSON for `binding-d507d44c00940b861dbd`, Mesh `ssh` and `exec` manifest and skill |
| 2026-12-01T22:04Z | Codex | Register the Jobs transport fix and re-approve the original schedule | Registration version 3 uses `mesh exec --timeout 90`. The portfolio-side change is confined to `scripts/publisher/register-commands.mjs`. A concurrent docs commit picked up that file and pushed it to main as `5e2168f`. Both workspace and home-directory invocations exited 0 for the original binding. The linked Mini checkout had advanced to Automations 1.4.9 during the run. MacBook and cloud plugin inventories verified both release commits. | Workspace run at 22:03:05Z, home run at 22:03:41Z, remote main, plugin inventories, Total Recall fact `fact-f4fbbd02-4d70-4e37-bcdf-ec5c5f4abc58` |
| 2026-12-01T22:06Z | Codex | Verify the direct run and finish the portfolio push gate on the Mini | The direct command reported today's brief already published and exited 0. The serial push gate passed syntax, both SSSS conformance runs, 271 site tests, 492 Jobs tests with one skipped, and the site build. No portfolio deployment was performed. The next cron slot has not occurred. | `total-recall jobs-market-brief`, `bash scripts/remote-gates.sh` exit 0, current schedule and last handled slot |
| 2026-12-06T02:07:48Z | Codex | Updated the five project documents for the December 5 automation incident | Added pending repair and acceptance checks | Recorded calendar recovery and recurring Logic backup failure from the two binding receipts. Acceptance requires an independently verified backup and actionable redacted errors. |
| 2026-12-06T02:11:39Z | Codex | Traced the automatic repair and queue-processing path | Added pending recovery and verification | Traced the producer order in scheduler.mjs against the live responder blocks. Added manifest and composed-binding acceptance checks. |
