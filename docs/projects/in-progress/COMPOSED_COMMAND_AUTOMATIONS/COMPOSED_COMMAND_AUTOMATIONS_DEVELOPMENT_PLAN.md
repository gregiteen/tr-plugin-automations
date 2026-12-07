# COMPOSED_COMMAND_AUTOMATIONS — Development plan

> **Project Prefix**: `COMPOSED_COMMAND_AUTOMATIONS`
> **Kanban State**: 🏗️ In Progress
> **Author**: Codex
> **Date**: 2026-11-29
> **Based on audit**: [COMPOSED_COMMAND_AUTOMATIONS_AUDIT.md](COMPOSED_COMMAND_AUTOMATIONS_AUDIT.md) (Complete)

## December 5 composed automation failures — calendar briefings and Logic backup

1. Resolve both registered command revisions and their scheduled workspaces. Reconstruct the failing stage from read-only diagnostics and reproduce the exit-code-only and malformed-output cases in fixtures.
2. Fix the failing owner boundary and preserve child exit status and redacted diagnostics. Pair with Google Accounts on the earlier `drive-list` failure. Inspect existing backup artifacts before deciding whether a replay is needed.
3. Verify a later valid calendar briefing and one complete scheduled backup with local completion and encrypted Drive artifacts confirmed. Preserve the previous verified backup until a replacement is verified.

4. Add an integration case where the responder reads the first alert-worthy failure during alert delivery. Verify that the ordinary manifest record is already readable. Add matching coverage for a registered composed binding and an invalid binding. Reconcile still-active blocked receipts once, preserving incident identity and existing approvals.

## Phases

1. Add Automations CLI operations for schedule, run and unschedule. Use existing native command resolution and cron semantics.
2. Feed validated bindings into the shared daemon loop and inventory. Keep execution receipts and failure behavior observable.
3. Verify create, repeat, update, scope/digest validation, expiry handling and manual execution. Stabilize the existing activation fixture.
4. Validate local installation and a real daemon run against the iiiii handbook command.
5. Fix the inherited state path in Composable CLI. Exercise child stderr, an empty stderr, and abnormal termination in Automations. Run both owners' gates serially. Release and install, then rerun the Jobs binding from the workspace and by ID from the daemon's home directory.
6. Update only the Jobs market brief registration in the portfolio repository. Run its push gate on the Mini, register the revised command, re-approve the original schedule, and verify both invocation paths with the same binding ID.
