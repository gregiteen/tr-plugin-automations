---
type: ui-chunk:chunk
plugin: automations
id: composed-command-schedule
title: Schedule, run or unschedule a composed command
description: Bind a registered composed command to a local cron, run the binding on demand, and remove the schedule while keeping the command.
timestamp: "2026-12-03T17:49:00Z"
intents: [schedule a composed command on a cron, run a scheduled command now, remove a command schedule and keep the command]
surfaces: [page]
panel: automations
operations: [schedule, run, unschedule, show]
data:
  - schedule:/ok
  - schedule:/id
  - schedule:/name
  - schedule:/schedule
  - schedule:/timezone
  - run:/ok
  - run:/id
  - run:/name
  - run:/exit_code
  - run:/error
  - run:/stderr_tail
  - unschedule:/ok
  - unschedule:/id
  - unschedule:/name
  - unschedule:/removed
  - show:/automation/schedule
  - show:/automation/last_handled_slot
  - show:/automation/last_run/at
  - show:/automation/last_run/state
  - show:/automation/last_run/exit_code
---
<section data-design-component="ledger-note" aria-label="Schedule, run or unschedule a composed command">
  <p data-design-component="ledger-label">Composed commands</p>
  <h2>Schedule, run or unschedule a composed command</h2>
  <p>Schedule a registered read or write command from its own workspace with a five-field cron. The reply names the binding ID and the timezone the cron follows. Scheduling approves the command source as it stands; schedule it again after the source changes.</p>
  <p>Run the binding by command name or binding ID to test it now. A failed run reports its exit code, the reason and the end of its error output. Unscheduling removes the binding and leaves the command registered.</p>
  <p>A schedule states when work should run. Open the binding's record to confirm the last handled slot and the observed exit state.</p>
</section>
