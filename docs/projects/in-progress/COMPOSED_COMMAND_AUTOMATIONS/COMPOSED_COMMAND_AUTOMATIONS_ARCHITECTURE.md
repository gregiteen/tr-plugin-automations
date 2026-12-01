# COMPOSED_COMMAND_AUTOMATIONS — Architecture

> **Project Prefix**: `COMPOSED_COMMAND_AUTOMATIONS`
> **Kanban State**: 🏗️ In Progress
> **Author**: Codex
> **Date**: 2026-11-29
> **Based on audit**: [COMPOSED_COMMAND_AUTOMATIONS_AUDIT.md](COMPOSED_COMMAND_AUTOMATIONS_AUDIT.md) (Complete)

## Ownership and data

Composable CLI remains the command authoring and dispatch surface. Automations stores one validated local definition per workspace command. Its existing daemon adds those bindings to the same plugin task loop and VFS receipt path as manifest tasks. Execution re-resolves the registered command and verifies the approved source digest in the original working directory. The child is the existing Total Recall CLI invoked with arguments only. Interactive, unregistered or risk-gated command forms require a separate execution path.

The binding has one identity per workspace and command. Atomic replacement isolates changes to the named binding. A removed or stale binding cannot silently run another command. The CLI and daemon share the same runner. Existing manifest tasks and peer inventory contracts remain supported.

The host supplies plugin-owned state paths. Composable CLI distinguishes its own path from the path of a calling plugin. Automations captures and redacts the end of the child's stderr before returning failure JSON. The same JSON feeds the scheduler's existing failure receipt. [Node child process documentation](https://nodejs.org/api/child_process.html#child_processspawnsynccommand-args-options)

The portfolio repository owns the Jobs command body. Register it through the existing publisher registration script with a 90-second Mesh deadline and a 100-second local deadline inside Automations' 110-second child budget. Use the current active cloud release and wait for its exit.
