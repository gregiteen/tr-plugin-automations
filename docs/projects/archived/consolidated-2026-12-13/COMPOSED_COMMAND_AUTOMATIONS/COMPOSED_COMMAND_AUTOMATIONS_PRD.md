# COMPOSED_COMMAND_AUTOMATIONS — Requirements

> **Project Prefix**: `COMPOSED_COMMAND_AUTOMATIONS`
> **Kanban State**: 🏗️ In Progress
> **Author**: Codex
> **Date**: 2026-11-29
> **Based on audit**: [COMPOSED_COMMAND_AUTOMATIONS_AUDIT.md](COMPOSED_COMMAND_AUTOMATIONS_AUDIT.md) (Complete)

## December 5 composed automation failures — calendar briefings and Logic backup

Scheduled composed-command failures report the redacted failing operation and distinguish runner errors, provider errors and invalid command output. A recovered calendar schedule stays recorded as recovered. The Logic backup reports success only after verifying its encrypted artifacts in Drive.

Publish a validated scheduled-failure receipt before requesting automatic repair. Provide a stable binding identity and scoped provenance for composed schedules. Preserve one repair request per incident across retries and keep recovered incidents distinct.

## Requirements

- Register a named Composable CLI command and five-field cron from its workspace using Automations.
- List and inspect the live binding and its run outcome. Keep unbound definitions visible as manual commands.
- Run the same binding on demand and unschedule it without removing the command.
- Preserve command scope, verify approved definition and risk at runtime, and fail closed on removal, shadowing or definition changes.
- Wire the iiiii handbook command through the same user-facing path without a new plugin or alternate scheduler.
- Report the exit, signal or spawn error for a failed child and retain a bounded, redacted stderr tail in the run result and scheduled receipt when available.
- Give the Jobs market brief the same noninteractive transport and deadline in direct and scheduled runs. Verify the existing cloud release returns its own outcome.
