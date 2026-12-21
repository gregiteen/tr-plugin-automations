# ALL_AUTOMATIONS — Development Plan

## CLOUD-DEFAULT-01 — Cloud default placement and backlog cleanup (2026-12-20)

Default `automations place <plugin>` to `cloud.mesh.ultrachat.app` when neither `--node` nor `--off` is supplied (`place.mjs`, `cli.mjs`, `place.spec.mjs`). Verified 6/6 tests passing via `total-recall code-quality test -- place.spec.mjs`.

Operational cleanup completed:
- **Mac mini (`macmini.mesh.ultrachat.app`):** archived 48 pending `task-queue` jobs (46 `lesson-fix-*`, 2 rule maintenance), cancelled all 48 (`pendingCount: 0`), and skipped 14 missed schedule slots via `automations resume --apply`. Mini runs **no daemon**.
- **Cloud (`cloud.mesh.ultrachat.app`):** placed 6 `selected-node` tasks onto `cloud.mesh.ultrachat.app` (`unplaced: 0`, `pendingCount: 0`), unscheduled obsolete `income-check-dec26` (`binding-8a7a74900afd51242202`), and confirmed 3 stale Metaharness retry records (`mxnqc1ul-edd79b4a`, `mxnqc19p-06e212f0`, `mxnqc0ra-ebd40c40`) already finished.

Remaining open items tracked in `TOTAL_RECALL_LAUNCH_PLAN`:
- False-positive `daemon: conflict` on Cloud (`foreign-pid` comparing `/root/total-recall` vs `/opt/jsn-node/...`, both `3.52.41`).
- Per-node `composable-cli` command store drift (Cloud vs Mini + legacy `~/.agent/commands/`).
- Failing Cloud cron tasks (`auth: secret account-sync`, `hermes: status`, `system-monitor: capacity-refresh`, `google-accounts: job-mail-check`, `openwiki: auto-refresh`, `skill-manager: optimize`, `meta-harness: maintenance*`, `income-private-check` stale digest, `global package maintenance`).

## SAFE-RESUME-01 — missed-slot skip and resume preview (2026-12-18)

Add `isMissedSlot`, `missedSlotPolicy`, the scheduler skip branch with a recorded skip event, `resumeScheduler`, the `automations resume` CLI subcommand and manifest entry, the inventory `skipped` state, owner README/skill text and scheduler/CLI specs. Verify `npm test` and `code-quality plugin-check`, then run a read-only `resume` preview against this node's plugin records.

## Queue reset and safe-resume requirements — 2026-12-17

Queue cleanup and abandoned MacBook lock recovery completed. Next implement and test explicit resume admission, missed-slot skip, bounded execution, and archived-work suppression; review current-code relevance of saved evidence before any manual reintroduction. Prioritize Core, SSSS, Auth and Project Manager. No scheduler activation until the new safeguards are verified. Offline/unconfigured devices remain outside verified coverage.

## A-030 — release and fleet acceptance (2026-12-17 22:37 UTC)

A-030 source and Mini live acceptance complete; 1.4.18 privately published and MacBook copied install verified. Remaining: qualify Core reviewed-replacement installer (six focused tests passed; previous broader suite had two provisioning timeouts), deploy exact source to cloud retaining prior directory, repair MacBook server through its actual owner without starting local daemon, and verify read-only inventory and backup-health on both. Production backup recovery remains Storage-owned; do not run the failed job to manufacture a success.

## A-030 — full inventory performance (2026-12-17)

Added a regression that refuses full plugin-catalog hashing, while preserving selected-node placement, historical outcome and handled-slot evidence. Updated owner fixtures for the manifest/record contract. Verify all 165 tests, source-scoped and full installed CLI reads, and Storage backup-health. Cloud and MacBook rollout requires a qualified owner release; no scheduling or backup mutation.

## COMPOSE-RECOVERY-04 — owner receipt reconciliation (2026-12-17)

Add optional paired reconciler, strict receipt projection, revision-bound context, scheduler hold/recovery path and fixture regressions. No actual scheduling, production deployment or live profile. CRM composed recovery adapter must use this contract before live acceptance.

## COMPOSE-RECOVERY-03 — correlated invocation identity (2026-12-17)

Add scheduler claim and terminal event identity, strict scheduled context parsing/readback, fresh manual context, child environment propagation and tests including claim write failure/no dispatch. Verify owner suite, actual pinned SSSS record and event, no live schedule or deployment. CRM owner still needs to consume this context and reconcile exact receipts with restricted credentials.

## COMPOSE-RECOVERY-02 — approved execution deadlines (2026-12-17)

Implement CLI option, persisted validation, idempotent schedule updates, outer timeout projection, manifest metadata and fixtures for legacy, changed, invalid and timed-out bindings. Verify entire owner suite and plugin check. No live scheduling or deployment.

## COMPOSE-RECOVERY-01 — pre-dispatch checkpoint (2026-12-17)

Test the new boundary against the pinned Core SSSS store, including persisted pre-dispatch state, failed checkpoint/no execution, interrupted final save/no same-slot replay, and ordinary bound/manifest task outcomes. Run owner quality gates. Keep deployed scheduler and live bindings unchanged; next integrate private input and owner-specific receipt reconciliation.

## Scheduled timeout follow-up

1. Cover the runner reporting a timeout after emitting successful JSON and returning child exit 0.
2. Record and project timeout exit 124 while preserving the child exit code.
3. Test source-scoped record lookup and read the existing Mini receipt with the released plugin.
4. Test peer collection ordering and compare repeated fleet reads with authenticated cloud and MacBook node-local reads.

> **Project Prefix**: `ALL_AUTOMATIONS`
> **Kanban State**: 🏗️ In Progress
> **Author**: Codex
> **Date**: 2026-10-29
> **Based on audit**: ALL_AUTOMATIONS_AUDIT.md (Complete, 8a32e2ee7834e918c1c2e75204f913b23946ac15)

---

## Execution contract
Derived from architecture and PRD R1–R8. Update the tracker before source edits; preserve dirty work and owner boundaries. Documentation is complete as a planning deliverable; implementation is still pending. Follow existing test/quality skills and run background gates on the Mac mini, recording actual exit status and logs. No push or release without authorization.

## Phase 0 — Audit and baseline
Completed audit with owner/host source identity and failing baseline. Preserve durable logs. Transfer all old card obligations into the new tracker and archive the old folder as superseded with a successor pointer; this does not finish its tasks.

## Phase 1 — P1 audit fixes and readiness
1. Coordinate SSSS_SKILL_PROPAGATION A-003/A-007 so owner preflight and provisioning work.
2. Fix plugin help and strict CLI error behavior (A-003).
3. Repair owner test discovery without concealing the separate injected hook-eval defect; diagnose and test that defect in the owning skill (A-004).
4. Remove fabricated task/health/fallback outputs and derive explicit unknown/error state immediately (A-002/A-008).
Exit: preflight ready, reliable baseline, no fake operational claims, help succeeds.

## Phase 2 — Source coverage and safe CLI
1. Implement plugin-owned normalized inventory and coverage contracts from architecture.
2. Add owner adapters for each audit source-matrix family, researching official platform/OS contracts before each external adapter; unsupported capabilities remain visible.
3. Retrieve actual source outcomes and runner availability independently of declarations/handled slots.
4. Add node/source/trigger/state filters, detail/status and source-supported control contracts; enforce IDs/scopes and bounded execution.
5. Verify mesh transport/version negotiation and safe read-effect parity in generic host contracts as necessary.
Exit: each required source/node reports data or an explicit diagnosed state, CLI/UI share contracts, no competing scheduler.

### CLI and execution acceptance before interface sign-off (A-014–A-016)

Verify owner cancellation on an isolated task queue, including stale ids and claimed tasks. Record authenticated local and peer reads and separate partial/unsupported cases. Trace a configured schedule to its daemon run, receipt and fresh output, and use that same evidence for dashboard status. Inspect the installed package and run the extracted collector in a fresh consumer with explicit adapters.

## Phase 3 — Bespoke interface and packaging
1. Reconcile brand, manifest/README and complete DESIGN tokens; hand-author token binding.
2. Implement navigation for overview/scheduled inventory, nodes/coverage, audit/history and supported run/action views.
3. Repair reconnect, stale refresh and clipboard feedback; keyboard/focus, 44px controls, reduced motion/high contrast.
4. Verify package contents, installed inventory refresh and source links without copying private state or dev dependencies.
Exit: all inherited card obligations represented and functional; no simulated state.

## Phase 4 — Verification
Run full owner npm test and relevant host auth/mesh/plugin integration gates. Exercise unauthorized/malformed/old-peer/timeout/offline/partial results, distinct run outcomes, source control permissions and lifecycle failures. Verify configured sources live through authenticated paths. Inspect card and panel at 360/768/1280 in actual dashboard, including keyboard and reduced motion. Check packaging/rollback and surface freshness. Capture durable artifacts, final finding dispositions and readiness evidence. Keep project in progress for any required incomplete source/node/test; request release authorization only after reviewed implementation is ready.

## Dependencies and stopping conditions
SSSS project owns shared skills/registry and provisioning pins. Source adapters depend on verified owner capabilities, never guessed execution. A required node/source failure blocks product completion but not investigation of independent failures. No new owner decision is necessary for this plan.

## First-principles directive
Greg clarified on 2026-10-29: do not retain old code without demonstrated value. Design from the required outcome and current contracts; existing implementation is evidence, not intended architecture. Before implementation, record retain/replace/remove decisions with verified value and tests. Replace inferior implementations instead of preserving legacy behavior. Preserve canonical data, authorization and useful external contracts independently of implementation reuse.

## Discovered acceptance blocker A-011
Actual dashboard Google login rejects localhost callback with redirect_uri_mismatch. Diagnose auth-owned callback configuration and repair source/config error before live visual acceptance. Preserve OAuth security and registered-client ownership; no bypass or fabricated session.

## Validator defect A-012
Card-only/secrets/scaffold selection requires manifest loading independent of manifest-check selection. Retain useful check battery, repair prerequisite loading and fail invalid/missing manifest. Verify nonzero actual checks and rejection of missing/invalid manifests; no0/0/0 success. Owner script and shipped scaffold must agree.

## Observed verification repair A-013

PW-27. Retire the card entry, promote the owner panel, add native design and SSSS documents, and validate real CLI projections and the authenticated bridge before linking the local candidate.

PW-27 preview follow-up. Replace the Copy inventory action with an inline, reversible JSON disclosure. Update the owner DOM test to assert selection, exact inventory data, escaped source text, and focus on close. Verify that an unsuccessful refresh clears the disclosure and run the owner suite on the Mac mini.

PW-27 reuse follow-up. Declare the installed Mesh node command and the automation responsibility in the owner manifest. Remove the invalid Auth brick declaration, retain the Auth session contract and validate reuse and the Home with the pinned Creator recorder.

Reproduce the focused PluginsPage failures, update tests to exercise current context-menu Run CLI and Plugin Catalog install/filter behavior, assert drawer/command selection causes no /run request, then run the focused suite and retain its actual log/exit. Do not restore removed product wrappers solely to satisfy stale tests.

## A-015 steps

1. Add `cron.mjs` and `scheduler.mjs` with FR-A15-2..6 and owner specs (argv split, declared timeout, failure tail and alert, inactive gating, placement, catch-up).
2. Declare the runtime module and daemon service in `plugin.json`; raise the version.
3. Core: add the generic daemon-service hook; delete `plugin-tasks.mjs`, `plugin-tasks.spec.mjs`, `plugin-cron.mjs` and their call sites; `plugin create` validates schedules with the manifest check.
4. Add Automations to the bundled defaults and sync the scaffold pin.
5. Run both suites on the Mac mini, restart the daemon from the new source, verify a real scheduled run, a correct `last_run` and that the cleanup task gets its arguments.

## RENAME-01 and DREAM-SCHED-01 — current checkout batch

1. Complete the scoped audit and update all five project files before code.
2. Rename manifest, package, CLI, UI, peer route, active docs and specs. Preserve the gate. Archive historical evidence with links. Leave core and repository names alone.
3. Add the per-node 03:40 dream task by hand. Add the shell-free core handler. Report child exit status and per-brain results. Reject unsupported core and invalid success output.
4. Verify newest real outcome selection and mesh node separation. Add dream success, failure, timeout, unsupported-core, manifest and rename specs.
5. Run `npx vitest run` in this checkout. Review the diff through git-sentinel. Record results and all actions below. Do not install, deploy, commit or push.

## TASK-COVERAGE-01 — Plugin tasks run on every node

1. Diagnose cloud and MacBook scheduler state. 2. Report unplaced tasks. 3. Fix peer inventory auth. 4. Place the Hermes task. 5. Prove one run per task per node.
## TASK-COVERAGE-01 — scoped checkout steps
1. Read all five plan files. Record read-only cloud and MacBook diagnostics and their limits.
2. Report unplaced selected-node tasks from canonical placement records. Preserve disabled, invalid and unknown evidence.
3. Reconcile each stored handled slot with exact-slot outcome events. Preserve the newest real outcome independently.
4. Replace the peer credential mismatch with mesh-owned read transport and explicit partial metadata fallback. Use fixture specs for auth, failure, bounds and node isolation.
5. Run `npm test`. Review the diff with `total-recall git`. Close only proven checkout tasks. Keep remote repair, Hermes placement and fleet execution proof open. The harness owns commits and pushes.

## A-017 Receipt verification

1. Confirm the installed CLI drops the existing failure output and capture the isolated suite baseline.
2. Add an opt-in local terminal receipt to `show`. Reuse the existing event reader and reject other commands, remote use and nonterminal input. Verify dated selection and credential filtering.
3. Run the owner suite on the Mac mini. Read the existing OpenWiki failure through the candidate's native CLI handler and record its outcome in the tracker.

## DOCS-QS-01 — Quick-start verification plan

1. Read the manifest, command help, and owner implementation.
2. Run the selected local CLI or isolated fixture and record its output and exit status.
3. Link the quick start and one shared capture, then verify all added relative links and whitespace. The [Quick start and screenshot](../../../QUICKSTART.md#local-verification) carries the outcome.

## 2026-11-30 incident work

1. Persist failure streak and event evidence. Verify first failure, repeat, recovery, and failed delivery.
2. Verify the host scheduler on the Mac mini. Record separate evidence for the source and installed daemon.
3. Follow up on owner-specific failures using their existing commands and retain pending incidents until checked.

Exercise the timed-slice boundary, restart from a committed receipt, verify per-brain retry, and verify that an incomplete cycle remains visible.

## Fleet inventory repair

Pass the validated source filter through local collection and the fixed Mesh read command. Start peer and local collection together so local inventory does not consume the transport time budget. Verify that scoped reads never start unrelated collectors and that mixed-version and offline peers preserve coverage. Exercise the MetaHarness process projection with terminal and live states, disabled or missing ownership, and withheld prompt and path fields. Compare installed fleet reads under concurrent calls on the Mini.

Exercise Linux timer discovery with and without a session bus environment. Verify installed user-timer records via the Mini's fleet inventory and check the cloud deployment endpoint.

Test collection order when the OS probe succeeds or fails, and verify deadline errors. After deployment, compare the actual Linux operating-system record identifiers in a full and source-only fleet read.

### Scheduled Dream completion

Exercise legacy checkpoint migration, later-slot completion and terminal failure. Verify the installed schedule reports the state and the parent keeps a bounded wall deadline.

## December 4 Mesh Home activity

Verify cold fresh-process fleet collection, exact lifecycle precedence, and projection filtering with Mini regressions. Compare Cloud, MacBook and offline nodes with direct status. Smoke the installed CLI and the authenticated Mesh Home consumer. Track old-peer compatibility and the actual observation latency without running any jobs.

## Link Agent Wallet integration — 2026-12-12

After Stripe/Auth integration and one verified live payment, test policy binding, duplicate suppression, budget limits, changed fee quotes, cancellation, revocation, missed schedules, restart recovery and alerting. Add no recurring payment schedule before specific operator authorization; maintain existing automation pause.

## December 12 — Payments owner implementation and verified Link approval boundary

Architecture decision approved by operator: the new dedicated Payments plugin (tr-plugin-payments / PAYMENTS_PLUGIN) owns provider-independent purchase requests, policy, approval orchestration and operational settlement state. Stripe remains provider-specific Link execution owner, Auth retains grants, Accounting retains evidence/books, AI Models requests replenishment, Automations schedules only explicitly approved policy. This supersedes earlier Stripe-owned orchestration language. Link native authorization is verified on Mac mini. Payments request/quote and provider approval foundation implemented; no merchant checkout execution, live charge, accounting posting or automatic recharge completed.
