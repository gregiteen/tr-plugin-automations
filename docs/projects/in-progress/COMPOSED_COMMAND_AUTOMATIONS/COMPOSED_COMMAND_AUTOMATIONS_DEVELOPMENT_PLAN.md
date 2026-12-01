# COMPOSED_COMMAND_AUTOMATIONS — Development plan

> **Project Prefix**: `COMPOSED_COMMAND_AUTOMATIONS`
> **Kanban State**: 🏗️ In Progress
> **Author**: Codex
> **Date**: 2026-11-29
> **Based on audit**: [COMPOSED_COMMAND_AUTOMATIONS_AUDIT.md](COMPOSED_COMMAND_AUTOMATIONS_AUDIT.md) (Complete)

## Phases

1. Add Automations CLI operations for schedule, run and unschedule. Use existing native command resolution and cron semantics.
2. Feed validated bindings into the shared daemon loop and inventory. Keep execution receipts and failure behavior observable.
3. Verify create, repeat, update, scope/digest validation, expiry handling and manual execution. Stabilize the existing activation fixture.
4. Validate local installation and a real daemon run against the iiiii handbook command.
5. Fix the inherited state path in Composable CLI. Exercise child stderr, an empty stderr, and abnormal termination in Automations. Run both owners' gates serially. Release and install, then rerun the Jobs binding from the workspace and by ID from the daemon's home directory.
6. Update only the Jobs market brief registration in the portfolio repository. Run its push gate on the Mini, register the revised command, re-approve the original schedule, and verify both invocation paths with the same binding ID.
