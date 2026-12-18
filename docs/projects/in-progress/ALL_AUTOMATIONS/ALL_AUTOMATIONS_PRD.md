# ALL_AUTOMATIONS — Product Requirements

## SAFE-RESUME-01 — missed slots and operator-approved resume (2026-12-18)

Before scheduler activation, the scheduler skips a historical missed schedule slot by default (more than 15 minutes late): it advances the handled marker and records a `skipped` (`missed-slot`) outcome instead of replaying it. `automations resume` previews missed slots and the planned action; `--apply` advances stale markers without running anything; `--latest` runs the latest missed slot once. An operator-archived backlog is never replayed automatically. Execution stays sequential and the FinOps gate bounds cost. This implements the safeguards named in the 2026-12-17 queue-reset requirements.

## Queue reset and safe-resume requirements — 2026-12-17

Before future scheduler activation, require an explicit operator-approved resume preview, skip historical missed schedule slots by default, bound concurrent execution and cost, and prohibit automatic replay of this operator-archived backlog. Preserve original task evidence; recover useful work only against current code and explicit approval. These are acceptance requirements, not implemented safeguards.

## A-030 — release and fleet acceptance (2026-12-17 22:37 UTC)

Release acceptance requires exact private source, installed digest, activation and actual source-specific CLI readback on each authorized node. Preserve existing schedule enablement, owner receipts and cloud-only memory-mode restrictions. No inventory read may start jobs or expand authorization. Reviewed installed drift must be replaced only via the Core owner with prior source retention and exact hash/provenance checks.

## A-030 — full inventory performance (2026-12-17)

Full and compact schedule inventory must use the same owner-backed manifest, activation, placement and run-marker discovery. Full inventory retains historical SSSS event outcomes, exact handled-slot matching and terminal-only failure receipt controls. It must not hash unrelated plugin payloads or infer backup success.

## COMPOSE-RECOVERY-04 — owner receipt reconciliation (2026-12-17)

Opt-in schedule --reconcile <registered-read-command>. Same approved nonsecret arguments and original invocation context; independent source/digest verification. Bind recovery to the exact persisted binding revision. For uncertain scheduled outcomes, attempt lookup at most every five minutes; hold new slots until one matching successful receipt is observed. Empty, multiple, invalid, unavailable or failed receipts remain review; never replay. Legacy bindings unchanged.

## COMPOSE-RECOVERY-03 — correlated invocation identity (2026-12-17)

Generate a new invocation UUID before each scheduled composed dispatch; persist it with the checkpoint, confirm readback, append a canonical pre-dispatch claim event, and retain the same UUID and UTC claim month in the terminal event. A manually invoked binding gets a fresh UUID. Pass only nonsecret correlation metadata to the registered command; never trust ambient run IDs, and do not replay composed executions automatically.

## COMPOSE-RECOVERY-02 — approved execution deadlines (2026-12-17)

Allow explicit per-binding child timeout in milliseconds, positive integer 1000–585000, default 110000 for existing bindings. A changed deadline requires a schedule update. Reject invalid persisted values and run-time override flags. Scheduler outer timeout equals the approved child budget plus 15000 ms; on-demand manifest ceiling is 600000 ms, the pinned host validator maximum (including the 15000 ms runner allowance). No new secret access or private data stored.

## COMPOSE-RECOVERY-01 — pre-dispatch checkpoint (2026-12-17)

Before a composed binding dispatch, persist and verify its selected slot in the existing SSSS plugin record with a review outcome indicating uncertain execution. If persistence/readback fails, do not dispatch. A restart must not automatically replay that slot. Successful/failed actual results replace the provisional outcome; later independent slots are unchanged. Preserve routine manifest tasks and operator-approved retry policy.

## Scheduled timeout follow-up

- Record a task deadline as a failure with effective exit code 124. Preserve the child exit code in its local failure receipt.
- Apply the same rule to historical events. Preserve successful and idle outcomes for completed tasks.
- Resolve a single automation's source from its ID. Keep local failure receipts terminal-only.
- Preserve authenticated peer inventory through a slow local scan and report remote source failures independently.

> **Project Prefix**: `ALL_AUTOMATIONS`
> **Kanban State**: 🏗️ In Progress
> **Author**: Codex
> **Date**: 2026-10-29
> **Based on audit**: ALL_AUTOMATIONS_AUDIT.md (Complete, 8a32e2ee7834e918c1c2e75204f913b23946ac15)

---

## Problem and outcome
The current plugin presents installed plugin schedules as user automations, omits other sources, and displays invented health. Greg needs one truthful automation workspace across the mesh, while Composable CLI remains the owner of reusable command definitions and execution.

## Requirements and acceptance
| Requirement | Audit basis | Acceptance |
|---|---|---|
| R1 Complete source coverage | A-001, A-008 | Inventory plugin tasks, daemon maintenance/watchers, queue/research, workflow/trigger bindings, OS and configured platform sources through owner adapters; return source coverage for every node. Unsupported, disabled and failed sources are visible. |
| R2 Truthful operational state | A-002, A-008 | No fixed tasks or fabricated success. Keep declaration, enabled state, runner availability, last handled slot and observed execution outcome distinct. Unknown is explicit. |
| R3 CLI and authorization parity | A-003, A-009 | Working help, structured list/filter/detail/status contracts, invalid-input failures and owner-delegated supported controls. Every UI action maps to an authorized CLI operation; read access does not grant mutation. |
| R4 Reliable baseline | A-004 | Real plugin suite passes with intended discovery; injected hook evaluation failure is diagnosed/fixed in its owning source and verified independently. |
| R5 Ready SSSS dependency | A-005 | Owner preflight passes with current supported skill resolution and receipt; propagation tracker owns shared work. |
| R6 Functional bespoke interface | A-006, A-007 | Consistent Automations identity; real inventory, source/node coverage, details/history and supported action navigation; reconnect and clipboard failures work; keyboard/focus, 44px controls, reduced motion and responsive 360/768/1280 inspection pass. |
| R7 Preserve existing work | A-010 | Transfer every unfinished legacy task and evidence, then archive superseded docs with successor pointer; no duplicate active tracker. |
| R8 Safe data and execution | A-001, A-008, A-009 | Bounded owner adapters, secret-free summaries, strict node/source IDs, source scopes, no arbitrary shell control, SSSS operations/events for plugin-owned persistent mutations. |

## User journeys
Greg opens Automations and sees real source coverage per node before interpreting counts. He filters by node, source, trigger or state, opens an automation’s origin and latest observed outcome, and uses only controls the source actually supports. Failed discovery identifies the affected source without erasing successful results. CLI supplies the same facts and actions. Reusable composed commands stay discoverable through Composable CLI; an explicit binding identifies an automated invocation.

## Scope and boundaries
The audit source matrix is the minimum coverage contract. A source adapter must declare discovery, available controls and evidence freshness. OS/external provider adapters require official contract research and authenticated checks before enabling; absence remains visible. Delegate execution and scheduling to source owners and the existing daemon. RENAME-01 sets the namespace to `automations`. This project does not authorize publication, purchase or service deployment. No new scheduler, fake state, hardcoded personal host or vault copy is permitted.

## Completion and dependencies
SSSS_SKILL_PROPAGATION supplies R5 and shared hook work coordination. Complete all findings and acceptance, preserve prior work, and verify full owner tests plus authenticated runtime/visual behavior before product completion. Documentation completion is a planning milestone only. No release criterion is satisfied by a manifest declaration or a successful unauthenticated request.

## First-principles directive
Greg clarified on 2026-10-29: do not retain old code without demonstrated value. Design from the required outcome and current contracts; existing implementation is evidence, not intended architecture. Before implementation, record retain/replace/remove decisions with verified value and tests. Replace inferior implementations instead of preserving legacy behavior. Preserve canonical data, authorization and useful external contracts independently of implementation reuse.

## Discovered acceptance blocker A-011
Actual dashboard Google login rejects localhost callback with redirect_uri_mismatch. Diagnose auth-owned callback configuration and repair source/config error before live visual acceptance. Preserve OAuth security and registered-client ownership; no bypass or fabricated session.

## Validator defect A-012
Card-only/secrets/scaffold selection requires manifest loading independent of manifest-check selection. Retain useful check battery, repair prerequisite loading and fail invalid/missing manifest. Verify nonzero actual checks and rejection of missing/invalid manifests; no0/0/0 success. Owner script and shipped scaffold must agree.

## R9 — Host verification contract (A-013)
Plugin page acceptance must exercise current owner-card isolation, explicit context-menu/drawer command selection, catalog install and use-case filtering. Opening discovery or command UI must not execute a plugin command. Assertions should verify user-visible outcomes and network request bodies rather than require retired layout labels.

## R10 — CLI, owner controls and execution evidence (A-014–A-016)

PW-27 requires an Auth-backed native Home, bespoke root DESIGN.md, and hand-authored blocks for all four operations and safe response fields. Show local inventory immediately and offer an explicit read across the mesh. Keep source-owned cancellation confirmed and preserve accurate unavailable states.

- The native Home lets the operator open or hide the current inventory JSON. Opening selects the complete read-only snapshot and explains how to copy the selection. A refresh clears the previous snapshot.
- The owner manifest records shared Mesh node discovery and requires Auth for dashboard session verification.

- The installed CLI distinguishes a visible declaration, runner availability, the latest source-owned execution, and unsupported or incomplete coverage. Read each configured source and peer through its own contract.
- An eligible local cancellation records the exact outcome from the task owner. Pending cancellation and interruption of a running task are separate promises. Confirm the owner semantics before exposing either action beyond its verified scope.
- The portable capability runs with explicit adapters in a fresh application. Daily catalog freshness (Launch Plan R11.4) requires an actual daemon run and refreshed artifact. The card and its visual acceptance depend on proven CLI results.

## A-015 — this plugin owns plugin-task scheduling (Greg, 2026-11-09)

- **FR-A15-1:** Automations is a bundled default plugin shipped with Total Recall and owns all scheduling of manifest `tasks`. Core keeps no scheduler, cron parser or task runner.
- **FR-A15-2:** a task command is split into subcommand and arguments (`cleanup --auto --json` runs `cleanup` with `--auto --json`).
- **FR-A15-3:** timeout is the task's `timeout_ms`, else the subcommand's declared `timeout_ms`, else 60 s.
- **FR-A15-4:** scheduling runs against the global brain (home), so run records and `plugin.task_run` events land where `list` reads them.
- **FR-A15-5:** a failed run logs the tail of its output and alerts the operator through operator-alerts, once per task per day.
- **FR-A15-6:** existing behavior is kept: per-node and selected-node placement, repository activation gating, one-day catch-up, sequential runs, first sighting waits for the next slot.

## RENAME-01 — AUTOMATIONS identity

Use `automations` for the plugin id and CLI command. Use `tr-plugin-automations` for the package name. Rename UI tags, classes, routes, help and specs. Remove the old namespace from active files. Preserve archived documents and Action Log history. Keep the gate's owned commands. Do not change core or repository and folder names. Do not commit or push.

## DREAM-SCHED-01 — dream schedule

Declare `Dream every brain on this node` at `40 3 * * *`, with command `dream --all-brains` and placement `per-node`. The plugin owns the schedule. Core owns dream execution. Decay runs within dream. The plugin must return the exit status and per-brain results. Unsupported core, process failure and invalid results must fail clearly. `list` must show the task and its last real outcome per node. Keep unknown outcomes explicit. Specs and `npx vitest run` must pass. Cloud fleet rollout remains outside this checkout task.

## TASK-COVERAGE-01 — Plugin tasks run on every node

Every installed plugin task runs on its declared placement on every enrolled node, and each run records an outcome; selected-node tasks without a node are reported as unplaced, never silently idle; peer inventory works over its normal path.
## TASK-COVERAGE-01 — task coverage
Report selected-node tasks without a selected node as unplaced. Preserve invalid and disabled states. Keep missing peer placement evidence unknown. Report the latest real outcome and the outcome for the latest handled slot separately. An initialization marker or unmatched slot never proves execution. Read cloud and MacBook state through read-only `total-recall mesh exec`. Record failures and stale outcomes. Repair the peer inventory credential mismatch in this plugin. Preserve auth boundaries and partial metadata coverage. Add fixture specs for each behavior and pass `npm test`. Make no remote changes, commit or push. Fleet-wide execution proof remains open.

## A-017 Local failed-run receipt

Show the retained diagnostic, timeout and duration for one failed plugin task when the operator explicitly requests its receipt in a local terminal. Preserve the usual inventory and peer output. Omit diagnostic lines that carry credential labels or key material. A legacy receipt with no diagnostic must remain distinguishable from a successful run.

## DOCS-QS-01 — Quick-start acceptance

Link the owner explanation to a repeatable first workflow and a useful next workflow. Describe prerequisites, output, and the boundary between local reads, writes, and provider use. The evidence must say which behavior was actually exercised. See [Quick start and screenshot](../../../QUICKSTART.md#local-verification).

## Routine failure recovery before escalation

Persist the result of each scheduled run. A routine first failure should get its next scheduled attempt without interrupting the operator. Escalate an ongoing failure once with the affected node and task. A confirmed success closes the incident. Existing direct critical alerts stay immediate. Additional execution requires either a declared read effect or an explicit safe recovery contract.

Run the scheduled Dream cycle across all local brains within the host limit per invocation. Keep evidence for each brain and retry one failure before marking the nightly cycle failed.

## Targeted fleet readback

A request for one automation source reads only that source on each node. Each peer reports the requested source's coverage and fresh records, or its failure or offline status. The agent-platforms source exposes locally owned MetaHarness managed process identity, harness, state and timestamps without task text, output or file paths. Coverage identifies any agent activity outside that provider contract.

Linux inventory must read the current user's timers from an authenticated mesh session when the user's local systemd manager is available.

A full read preserves operating-system records available in a source-only read. A subprocess abort remains visible in coverage.

### Scheduled Dream completion

Carry the same Dream cycle forward through bounded scheduled slices until it reaches a terminal outcome. Report per-brain failures and avoid repeating daemon-owned session ingest.

## December 4 Mesh Home activity

Use canonical Mesh status and stable local and peer identities. Retain distinct historical node entities and state when a source cannot be observed. Merge managed lifecycle rows, retry parents and legacy process rows using exact owner identities. Add a compact Home activity view with current jobs, recent outcomes, schedules and source coverage. Keep full history and queue alerts on their owning paths.

## Link Agent Wallet integration — 2026-12-12

Support optional recurring payment/replenishment schedules only after the Stripe owner exposes a verified contract and the operator explicitly approves merchant, account, amount/currency, spending limit, frequency and policy. Show status, last result, next authorized action and immediate disable/revocation controls. Default to manual approval.

## December 12 — Payments owner implementation and verified Link approval boundary

Architecture decision approved by operator: the new dedicated Payments plugin (tr-plugin-payments / PAYMENTS_PLUGIN) owns provider-independent purchase requests, policy, approval orchestration and operational settlement state. Stripe remains provider-specific Link execution owner, Auth retains grants, Accounting retains evidence/books, AI Models requests replenishment, Automations schedules only explicitly approved policy. This supersedes earlier Stripe-owned orchestration language. Link native authorization is verified on Mac mini. Payments request/quote and provider approval foundation implemented; no merchant checkout execution, live charge, accounting posting or automatic recharge completed.
