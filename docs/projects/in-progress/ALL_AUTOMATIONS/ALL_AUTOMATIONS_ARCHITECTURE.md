# ALL_AUTOMATIONS — Architecture

## SAFE-RESUME-01 — missed-slot skip and resume preview (2026-12-18)

`latestDueSlot` stays the one due-slot computation. `isMissedSlot` treats a slot reached more than 15 minutes late as historical; the scheduler then advances `task_runs`, records a `plugin.task_run` event with `outcome: "skipped"` and `skip_reason: "missed-slot"`, and reports `{skipped: true, skipReason: "missed-slot"}`. `task_policy.missedSlots: "latest"` (plugin record) or an explicit `missedSlots` option restores one-day catch-up for that plugin. `automations resume` previews each task whose marker leaves a due slot in the past; `--apply` advances the marker to that slot and clears its failure incident without dispatch; `--latest` runs the latest missed slot once through the normal runner. The inventory maps skipped outcomes to the `skipped` state; the UI renders it as a neutral note. Execution remains sequential and the FinOps gate bounds cost. No new store, scheduler, or authorization.

## Queue reset and safe-resume requirements — 2026-12-17

Operational reset uses the existing Core cancelTask expected-status VFS transition, preserving archived envelopes in place; no second queue or scheduler. Exact abandoned MacBook lock recovered through installed SSSS withFileLock protocol with verified age and identity after copying evidence outside the runnable queue. Do not generalize a seven-day threshold to active locks. Memory-only cloud restriction and local daemon inactivity remain unchanged.

## A-030 — release and fleet acceptance (2026-12-17 22:37 UTC)

Release 1.4.18 aligns package, lock, plugin and skill versions and consolidates COMPOSE-RECOVERY-01–04 with A-030 inventory projection. Core owns source pinning and guarded replacement, not scheduler logic. A copied installed plugin is independent of its owner checkout; stale server, activation and source revision are separate observations. Retain historical event replay and original failure evidence; no duplicate scheduler or daemon.

## A-030 — full inventory performance (2026-12-17)

Both inventory modes use discoverPlugins, pluginActivation and readPluginRecord for schedule metadata. Full mode still replays SSSS events through the Core owner and preserves event-based ordering. Compact mode uses the existing scheduler outcome projection. Dynamic composed bindings remain included; no scheduler state or authorization changes.

## COMPOSE-RECOVERY-04 — owner receipt reconciliation (2026-12-17)

Project recovery policy through existing asTasks and checkpoint fields; hash the persisted binding revision, including both approved source digests. Scheduler calls the owner runner's distinct reconcile path for an existing invocation. Persist limited evidence and an SSSS reconciliation event. No generic secret brokerage or raw CRM payload; no cross-node exactly-once guarantee. Recovery risk metadata is operator-approved code, not sandbox enforcement.

## COMPOSE-RECOVERY-03 — correlated invocation identity (2026-12-17)

Reuse SSSS plugin record and appendVfsEvent; the claim event retains historical run identity even after a later slot replaces its projection. Pass scheduled UUID and claim month through explicitly validated scheduler CLI arguments and verify against the current provisional record before execution. Child environment contains only correlation fields, not authority. No new store, credential access, cross-node CAS or business result persistence.

## COMPOSE-RECOVERY-02 — approved execution deadlines (2026-12-17)

Extend existing binding v1 with optional timeout_ms, validating on create/read and projecting it through asTasks. Keep backward compatibility for absent field. Runner uses the saved timeout, not ambient or per-run overrides. Auth resolution remains in the owning composed command; a separate permissioned private input/run context contract is required before CRM scheduling.

## COMPOSE-RECOVERY-01 — pre-dispatch checkpoint (2026-12-17)

Use the existing task_runs and task_outcomes projections through Core patchPluginRecord, read back exact slot and provisional outcome before dispatch. No separate ledger, scheduler or raw vault edits. Preserve prior observed latest outcome until dispatch completes. An interrupted checkpoint is review, not successful execution. This single-daemon checkpoint does not provide concurrent distributed claims, or settle a CRM receipt.

## Scheduled timeout follow-up

The scheduler writes the effective exit code to the existing VFS event and retains the child exit code on timeout. Inventory uses the stored timeout flag to normalize earlier events and exposes the child status in the local failure receipt. The single-record CLI scopes collection to the source encoded in the ID.

Collect peer results concurrently and drain the SSH and metadata transports before the local synchronous VFS scan. Return records in the original node order. Budget both phases in the inventory command deadline.

> **Project Prefix**: `ALL_AUTOMATIONS`
> **Kanban State**: 🏗️ In Progress
> **Author**: Codex
> **Date**: 2026-10-29
> **Based on audit**: ALL_AUTOMATIONS_AUDIT.md (Complete, 8a32e2ee7834e918c1c2e75204f913b23946ac15)

---

## Derivation and ownership

PW-27 promotes the existing inventory workspace into the native Home and requires the host command bridge. The selected source still owns cancellation. Scope, schedule, outcome and controls are independently indexed by semantic SSSS blocks. The browser layout inherits DESIGN.md tokens and does not contact peers without the explicit mesh read.
Derived from completed audit A-001–A-010 and PRD R1–R8. Implementation belongs in `tr-plugin-user-automations`; Total Recall supplies generic plugin loading, auth, mesh, task and telemetry contracts. Composable CLI retains command definitions/execution. Source owners retain scheduling and mutations. SSSS_SKILL_PROPAGATION owns shared skill readiness and registry repair.

Derived from completed audit A-001–A-010 and PRD R1–R8. Implementation belongs in this plugin; Total Recall supplies generic plugin loading, auth, mesh, task and telemetry contracts. Composable CLI retains command definitions/execution. Source owners retain scheduling and mutations. SSSS_SKILL_PROPAGATION owns shared skill readiness and registry repair.

## Inventory architecture
A plugin-owned collector calls an adapter registry. Each adapter declares source ID, version/capability, discovery method, supported controls and required authority. Collectors return independent source results per node, then normalize records without collapsing errors into empty arrays. Adapter errors are bounded and cannot erase another source’s results. Enumerate known nodes through mesh, include local self exactly once, and retain offline/unsupported nodes.

Proposed normalized record: stable source-owned ID, node ID, source kind, display name, origin reference, trigger kind/config summary, enabled state, placement, runner availability, observed run state/time/outcome, supported actions, checked time and evidence origin. Separate reusable definitions from active trigger bindings. Do not include secret values, arbitrary payloads or complete environment blocks. Coverage record: node, source, status (`ok`, `disabled`, `unsupported`, `offline`, `unauthorized`, `error`), checked time and safe diagnostic. Overall completeness derives from required coverage, never task count.

## Source contracts
| Adapter | Read owner | Mutation/runner owner |
|---|---|---|
| Plugin schedules/history | plugin-store and plugin task telemetry | plugin scheduler/owner CLI |
| Durable tasks/research | task-envelope/research owner | task/research owner CLI and daemon |
| Maintenance/watchers | owner configuration/status contracts | existing daemon and watcher owners |
| Workflow/trigger bindings | validated SSSS reader | actual supported workflow host; otherwise unsupported |
| Composed/group bindings | Composable CLI/group metadata | existing composed/group owner |
| OS/platform sources | explicit, researched owner adapter | source-native owner through validated operations |

First implementation establishes exact read contracts for each source and records capability failures. Generic host contracts may be extended only where necessary; no automation UI/domain controller moves into core. Existing peer plugin endpoint remains a compatibility source, not an all-source completeness signal. Additional peer inventory uses a plugin-owned CLI/adapter contract with authenticated mesh transport and explicit version negotiation.

## CLI and control boundaries
Use the `automations` namespace. Specify list/status/show and filters before implementing; controls are exposed only after owner capability and authorization are verified. CLI output and UI consume the same normalized result. Validate IDs and arguments; execute bounded argument arrays, not user-concatenated shell. Preserve config:write for mutations; any generic read-effect enhancement requires authenticated scope tests. HTTP handlers must not shell out for credential resolution; host startup owns credential cache.

## State and audit
Read inventory is derived and disposable. Existing owner state remains canonical. If plugin configuration or action history is necessary, declare validated SSSS schemas and operation/event envelopes before mutation. Use stable identity, idempotency and source authority; no second scheduler or duplicated queue. Run outcomes reference observed events rather than last handled slots.

## Interface
Hand-author consistent bespoke brand/design in owner files. Provide purpose-defined navigation for overview/coverage, automation details/history and source-supported controls; do not auto-generate a screen per subcommand. Show not-checked/loading/partial/error states and data freshness. Render untrusted text safely, await clipboard result, make reconnect idempotent, cancel/discard stale refreshes, clean listeners/timers, preserve keyboard focus and reduced-motion preference. Controls have 44px targets. Existing scheduled/nodes/audit/run obligations map to these functional views; do not drop them through renaming.

## Failure, compatibility and rollback
Malformed or old peers are unsupported/error, never empty success. Node CLI reachability is independent of peer HTTP readiness. Snapshot changed owner files/package metadata before installation, preserve private brain and existing dirty work, and restore through owner plugin tooling if acceptance fails. No push/release/deploy is implied by these docs. Verify install packaging and surface refresh explicitly before delivery.

## Verification design
Source-specific positive/negative fixtures and owner tests; integration checks for auth scope, partial peer failure, bounded timeout, distinct handled/outcome state and controls; actual runtime collection for configured adapters; live responsive card/panel inspection at 360/768/1280. Offline or unsupported source evidence is a valid diagnostic but cannot certify required completed coverage.

## First-principles directive
Greg clarified on 2026-10-29: do not retain old code without demonstrated value. Design from the required outcome and current contracts; existing implementation is evidence, not intended architecture. Before implementation, record retain/replace/remove decisions with verified value and tests. Replace inferior implementations instead of preserving legacy behavior. Preserve canonical data, authorization and useful external contracts independently of implementation reuse.

## UI implementation decision — 2026-10-29, automation_ui
Replace the existing card and narrow panel rather than preserve their markup. Their fixed schedules, fake success path, token mismatch and lifecycle defects carry no verified product value. Retain the authenticated host execution contract. RENAME-01 replaces the custom-element names. A hand-authored Automations workspace uses four domain views: scheduled inventory, node/source coverage, observed audit outcomes, and source-advertised actions. The UI consumes backend schema_version 1, nodes[].automations and nodes[].coverage; it treats completeness and observed outcomes independently. No mutable UI store or scheduler is introduced. The card and full panel share the same purpose-built component implementation with a compact attribute, reducing behavior drift without imposing a cross-plugin template.

## Root implementation decision: source hook and read authorization
The registered global project-management source hook is a no-op; the verified local hook is a useful fail-closed implementation. Retain its small directory-check/check-audit contract and replace the global no-op and affected automation-owner hook only; preserve all other package content. Independently test failure and success. For generic plugin run authorization, retain conservative config:write execution: a plugin read declaration alone cannot prove arbitrary plugin code is safe. Add a separate explicitly declared read invocation contract only with bounded validated dispatch and scope tests; do not infer trust from a label.

### Verified host effect-contract choice
Installed plugin manifests are the existing trusted capability contract. Exact declared top-level read operations without credential input/secret args or alternate execution use config:read; unknown, write, malformed, credential or alternate-execution requests remain config:write. Retain authentication and plugin validation/runner checks. Test read-only callers denied mutation/unknown/credential requests and permitted declared reads. No automation-specific route is added to core.

## Backend implementation decisions (2026-10-29)
Replace the narrow collector and CLI: their data model cannot represent independent source coverage or observed execution. Retain only the demonstrated five-second bounded peer/auth contract and normalized legacy plugin-task aliases for compatibility. Retain owner APIs for task/research/VFS/events/daemon/command catalogs because they enforce selected-brain semantics and prevent a second state reader or scheduler. Add plugin-owned source adapters and strict list/status/show/cancel CLI; cancel delegates only a verified local task to the existing task owner. No arbitrary plugin/OS execution is offered. OS inventory reads declared launchd jobs/current crontab on macOS and systemd timers/current crontab on Linux; commands/env/payloads are excluded. Platform adapters lacking an authenticated inventory contract report unsupported explicitly. Official Apple launchd scheduled-job docs and systemd systemctl docs reviewed before adapter implementation; see backend-source-research.md evidence.

## Discovered acceptance blocker A-011
Actual dashboard Google login rejects localhost callback with redirect_uri_mismatch. Diagnose auth-owned callback configuration and repair source/config error before live visual acceptance. Preserve OAuth security and registered-client ownership; no bypass or fabricated session.

## Validator defect A-012
Card-only/secrets/scaffold selection requires manifest loading independent of manifest-check selection. Retain useful check battery, repair prerequisite loading and fail invalid/missing manifest. Verify nonzero actual checks and rejection of missing/invalid manifests; no0/0/0 success. Owner script and shipped scaffold must agree.

UI safety refinement: source write/send/destructive controls use an inline, target-specific confirmation inside the component, not a native confirm dialog. The host sandbox does not promise modal permission, so native dialogs could silently prevent a supported action. Confirmation is bound to the selected record and action index, cleared on selection/filter/refresh, and never invents unsupported controls.

## Host test repair decision (A-013)
Retain owner-card isolation and generic explicit context-menu/drawer command access because they preserve plugin ownership and do not perform implicit execution. Replace obsolete test selectors/expectations for removed wrappers with the current accessible catalog/context-menu/drawer journeys. No product source change is planned for these three failures; preserve pre-existing PluginsPage.tsx changes. Test source fixtures must support the real fetchPlugin detail request.

## Execution and standalone boundary (A-014–A-016)

Inventory adapts source records. The daemon owns scheduling and due-slot receipts, Meta Harness owns dispatch, and the task owner owns cancellation and resulting state. Preserve existing authorization on remote reads. The installed CLI binds those dependencies. The portable collector takes explicit adapters and exports normalized records. A reusable trigger binding must reuse the current daemon and dispatch contracts, and surface their receipts through inventory.

PW-27 inventory JSON uses a disclosure in the owner Home's shadow DOM. Serialize the current bridge response into an escaped read-only textarea and focus and select it on explicit activation. Closing returns focus to the disclosure button. Manual copy runs through the browser's normal selection controls and requires no clipboard capability in the iframe.

The manifest names `total-recall mesh nodes` for the Mesh node inventory the collector imports. Dashboard access uses the bundled Auth session contract. The standalone source collector takes explicit adapters and has no vendored Auth dependency.

Inventory adapts source records. The daemon owns scheduling and due-slot receipts, Metaharness owns dispatch, and the task owner owns cancellation and resulting state. Preserve existing authorization on remote reads. The installed CLI binds those dependencies. The portable collector takes explicit adapters and exports normalized records. A reusable trigger binding must reuse the current daemon and dispatch contracts, and surface their receipts through inventory.

## A-015 — scheduler runtime module

- `scheduler.mjs` (`runDuePluginTasks`, `start`) and `cron.mjs` (`parseCron`, `cronMatches`) live in this plugin. The manifest declares `runtime.modules.scheduler` and `runtime.daemon: ["scheduler"]`.
- Core gains one generic hook, `startPluginDaemonServices()` in `plugin-runtime.mjs`: the daemon imports every active plugin's declared `runtime.daemon` modules from the global brain and calls `start()`, keeping the returned stop function for shutdown. Core names no plugin.
- The scheduler reaches core primitives (plugin discovery and records, runner, VFS events, logger, mesh identity) through `TR_PACKAGE_ROOT`, as `adapters.mjs` already does.
- Manifest validation of `tasks` stays in core's generic schema check.

## RENAME-01 — identity boundary

Replace the old plugin namespace with `automations` in this checkout. Rename the package to `tr-plugin-automations`. Rename the UI element class to `AutomationsElement`. Register `tr-automations` and `tr-automations-card`. Use `/api/plugins/automations/run` for UI and peer reads. Preserve the gate. Archive old evidence without rewriting it. Core loading and repository names change separately.

## DREAM-SCHED-01 — execution boundary

Hand-author the manifest task. The existing scheduler splits `dream --all-brains` into the plugin operation and flag. The operation calls `spawnSync('total-recall', ['dream', '--all-brains', '--json'], { shell: false, ... })`. It validates structured per-brain results before reporting success. It preserves failed core exit status and returns nonzero for unsupported flags, missing results, process errors or signals. Set a declared dream timeout that allows a full run. Keep the host runner timeout above the child timeout.

Inventory reads each node's source-owned `plugin.task_run` events. Select the newest matching event across brains by event time or slot. Never treat a handled slot as an outcome. Keep separate node identities. Reuse the existing mesh collector. No extra decay task or scheduler is needed.

## TASK-COVERAGE-01 — Plugin tasks run on every node

Verify the scheduler service on cloud and MacBook; report unplaced selected-node tasks in `list`; fix the peer inventory 401 at its auth source; reconcile handled slots with outcome events.
## TASK-COVERAGE-01 — inventory evidence
Read `task_nodes` through plugin-store and discovered plugin identities. Add `selected_node` and `placement_state` to task records. An absent canonical selection is unplaced. Missing peer metadata is unknown. Keep enablement separate from placement.
Keep `last_handled_slot` as the stored marker. Include the observed slot in `last_run`. Add `last_handled_outcome` from an event with that exact slot. Report unknown when no matching event exists or the event has no boolean outcome. Do not repair canonical records during a read.
Request full peer inventory through mesh's `execMeshCommand` with the fixed command `total-recall automations list --local --json`. Bound execution to fifteen seconds and parse versioned output. Do not interpolate a task or node into shell text. If execution fails or is unavailable, request `/api/mesh/plugins/installed` with mesh auth. Report that result as partial. Do not send a mesh-sync token to the PAT-protected plugin-run route. Do not weaken host auth or add another remote runner.

## A-017 Receipt boundary

Reuse the existing SSSS event reader and automation ID. Bind the receipt lookup to the requested ID and require local terminal input in the existing read-only `show` operation. Keep receipt data out of default inventory, peer collection and browser commands. Resolve the most recent dated event across both existing brain scopes.

## DOCS-QS-01 — Workflow evidence boundary

The owner README links to authored documentation under `docs/`. The quick start describes local execution separately from configured runtime behavior. The owner CLI fixture injects inventory sources and subprocess results. It does not inspect a live task queue or mesh. The capture is stored once and linked from the [Quick start and screenshot](../../../QUICKSTART.md#local-verification).

## Scheduled failure lifecycle

Use `plugin.task_run` events for individual outcomes and a small per-command incident map in the plugin record. Advance from first failure to escalation on a later failed slot. Use a stable incident key across dates. Closing on a successful run restores eligibility for future escalation. Use the existing alert owner and send only bounded operational details.

The scheduled Dream command discovers targets via Core and checkpoints a daily cycle in Automations-owned SSSS state. The current slot advances bounded slices and rereads the newest checkpoint. A separate child enforces each brain's deadline. Manual all-brain Dream remains available.

## Fleet query and managed process ownership

Validate requested sources through the existing source allowlist at the CLI and inventory boundaries. Use a scoped local and peer collection, and keep the unfiltered transport and response intact. Resolve managed process state from the active MetaHarness runtime module and project only read-only status metadata. Remote mirrors are excluded to keep each peer authoritative for its own records.

Without session bus environment, use systemd's local-machine user-bus selector for the invoking user. Use the ordinary user scope from a configured session and retain partial coverage for unavailable managers.

In a full read, drain operating-system subprocesses before the synchronous plugin-task scan. Other collectors can proceed concurrently. Use an abort signal for subprocess deadlines so a deadline cannot silently look like a successful empty result.

### Scheduled Dream completion

Keep one serial leased Dream worker and checkpoint each outcome. Use Core’s scheduled maintenance path for local compilation and included-plan decay. Refresh legacy failures after the worker upgrade and preserve successful checkpoints.

## December 4 Mesh Home activity

Await the Mesh owner's presence observation before collecting. Filter targets before fanout. Use the installed Metaharness lifecycle and process-manager read contracts. Confirm terminal receipts before exposing active states. Give the activity view its own source selection and preserve stable automation IDs across the compact and full views.

## Link Agent Wallet integration — 2026-12-12

Automations schedules only an explicitly authorized Stripe-owned operation; AI Models can request credit replenishment, Auth owns wallet grants and Accounting owns receipts. Schedule binding must pin approved scope and command digest, use idempotent intent identity, and recheck current policy before any purchase. A declined, changed, uncertain, expired or revoked approval must stop the action and surface status without retrying an unknown charge.

## December 12 — Payments owner implementation and verified Link approval boundary

Architecture decision approved by operator: the new dedicated Payments plugin (tr-plugin-payments / PAYMENTS_PLUGIN) owns provider-independent purchase requests, policy, approval orchestration and operational settlement state. Stripe remains provider-specific Link execution owner, Auth retains grants, Accounting retains evidence/books, AI Models requests replenishment, Automations schedules only explicitly approved policy. This supersedes earlier Stripe-owned orchestration language. Link native authorization is verified on Mac mini. Payments request/quote and provider approval foundation implemented; no merchant checkout execution, live charge, accounting posting or automatic recharge completed.
