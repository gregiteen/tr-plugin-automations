> **Moved here 2026-11-05 from Total Recall core** (Greg: plugin work lives in the plugin's repository). The record it came from is `total-recall/docs/projects/archived/consolidated-into-total-recall-launch-plan/ALL_AUTOMATIONS`. Core dependencies are tracked in `total-recall/docs/projects/in-progress/TOTAL_RECALL_LAUNCH_PLAN`.

# ALL_AUTOMATIONS — Project Tracker

> **Project Prefix**: `ALL_AUTOMATIONS`
> **Kanban State**: 🏗️ In Progress
> **Author**: Codex
> **Date**: 2026-10-29
> **Based on audit**: ALL_AUTOMATIONS_AUDIT.md (Complete, 8a32e2ee7834e918c1c2e75204f913b23946ac15)

---

> **Based on Plan**: ALL_AUTOMATIONS_DEVELOPMENT_PLAN.md
> **Readiness Status**: Unverified — implementation and required verification pending

## ✅ Phase 0: Audit
- [x] Complete fourteen-section source/runtime audit and record source identities.
- [x] Record real Mini baseline: three plugin assertions pass; four injected suites fail; no clean-commit claim.
- [x] Preserve baseline logs under evidence/ and complete PRD, architecture and development plan sequentially.
- [x] Transfer all unfinished USER_AUTOMATIONS_CARD tasks and its evidence/history below.
- [x] Add successor pointer and archive superseded USER_AUTOMATIONS_CARD folder after transfer; preserve history.

## ⏳ Phase 1: P0/P1 audit fixes
- [x] Record first-principles retain/replace/remove decisions for collector, CLI, card and panel; justify all reused implementation. [Current evidence and decisions](ALL_AUTOMATIONS_AUDIT.md#first-principles-reassessment-2026-12-04)
- [x] A-005: Restore automation owner SSSS/preflight through SSSS_SKILL_PROPAGATION. The current checkout contains the SSSS skill, Total Recall lists it, and the operator confirmed the preflight acknowledgment.
- [x] A-003: Implement working help, structured CLI discovery and failure contracts. Candidate native runner verified help, JSON list/status/show and nonzero rejection of an unknown source.
- [x] A-004: Repair intended test discovery and independently diagnose/fix injected hook evaluation failure in owning skill. The gate discovered nine owner suites. The current scoped hook evaluation passed 7/7.
- [x] A-032: Align the shipped skill version with the manifest and pass the configured compliance check.
- [ ] A-002/A-008: Remove all fake schedules, initial active state and fallback success; derive observed health/outcomes.
- [ ] A-001: Establish complete automation-source inventory and per-node/source capability coverage.

## ⏳ Phase 2: Coverage, CLI and safe execution
- [x] Record the isolated owner test baseline in [the audit](ALL_AUTOMATIONS_AUDIT.md#cli-and-adapter-reassessment-2026-11-05).
- [x] A-014: Reconcile pending versus claimed/running task cancellation and prove the actual owner result. Verified through the candidate CLI with the pinned Core task owner and isolated queue.
- [/] A-015: Verify the installed host CLI and the portable collector in separate environments. Native scoped commands and the extracted package capability passed. Full installed inventory remains open under A-033.
- [ ] A-016: Prove an actual daemon catalog refresh receipt and freshness check. Gate card sign-off on the relevant CLI and source evidence.
- [x] A-014 repair boundary. Expose cancellation only for pending tasks when core declares a conditional owner operation. Pass `expectedStatus: 'pending'` and confirm the saved state through core readback. Hide cancellation on older hosts.
- [x] A-031: Resolve a local cancellation ID with the same Mesh identity as inventory and verify it against the real task owner in an isolated queue.
- [ ] A-033: Recover bounded installed plugin-task and full local inventory while preserving declarations, placement, outcomes and historical receipts.
- [ ] Implement normalized source-owned IDs, trigger/state/outcome/evidence records and coverage aggregation.
- [ ] Add plugin schedule/history, task/research, daemon maintenance/watcher and composed/workflow/trigger-binding adapters.
- [ ] Research and implement available OS/platform owner adapters; report unsupported/unauthorized/disabled discovery explicitly.
- [ ] Verify each configured adapter against actual authenticated runtime; do not equate schema support with execution.
- [ ] Implement filters/detail/status and only verified source-supported controls with owner scopes.
- [x] A-009: Verify safe read CLI/UI parity without weakening mutation authorization (24 host route tests pass).
- [ ] Verify bounded mesh transport, old/malformed peers, output privacy and SSSS operation/event contracts for any plugin state.

## ⏳ Phase 3: Interface and inherited card work
- [x] A-006: Complete consistent Automations branding and full ui/DESIGN.md token specification.
- [x] Bind hand-authored component styles to documented tokens.
- [x] Implement functional scheduled/overview, nodes/coverage, audit/history and run/action views; preserve inherited navigation intent.
- [x] A-007: Fix reconnect, listener/refresh lifecycle and observed clipboard success/failure.
- [/] Enforce 44px controls, keyboard/focus, reduced motion and high-contrast accessibility; live visual verification pending.
- [x] Add meaningful navigation, failure and lifecycle tests.
- [x] A-030: Report the observed readback after a confirmed action, including failure and stale-response cases. Verified in the native Home DOM suite; live dashboard acceptance remains below.
- [ ] Reconcile the active November USER_AUTOMATIONS_CARD suite and focused block evidence with this project's dashboard acceptance.
- [ ] A-034: Verify SSSS page blocks for schedule, run, unschedule and place. A separate unmerged candidate `51bf786` awaits integration review.
- [ ] Verify packaging, vendor test/documentation claims and automatic inventory/surface refresh.

## ⏳ Phase 4: Verification
- [/] A-013: Repair three stale PluginsPage test contracts using actual owner-card/context-menu/drawer/catalog journeys; preserve dirty source and verify no implicit command execution.
- [ ] Full plugin npm test and relevant host integration gates pass; actual logs retained.
- [x] Independent injected skill-hook evaluation passes in its owner (7/7; global source also 7/7).
- [ ] Auth, offline/partial/old-peer/malformed/timeout and outcome correctness checks pass.
- [ ] Live card/panel inspection at 360px, 768px and 1280px dashboard viewports passes.
- [ ] Verify zero simulated state and all source coverage/control acceptance from PRD.
- [ ] Verify package/install/rollback behavior and fresh instruction inventories.
- [ ] Resolve all findings, record durable readiness evidence; keep incomplete scope in progress.
- [ ] After implementation is verified, record separate operator decision for push/publication; no release is authorized here.

- [ ] A-011: Diagnose/fix auth-owned Google callback mismatch and complete authenticated live dashboard acceptance without bypass.

- [x] A-012: Repair selected-section validator prerequisite loading and prove valid/invalid scoped checks. Current scoped checks load the manifest and fail closed for missing and malformed manifests. Missing Home operation coverage is tracked in A-034.

## Verification Log
- 2026-10-30: Owner npm test exit 1, three assertions pass and four injected suites fail: [archived baseline](../../archived/ALL_AUTOMATIONS_EVIDENCE/baseline.log).
- 2026-10-30: Composable CLI baseline after dependency restoration: 29 pass, exit 0: evidence/composable-baseline.log.
- Documentation gate results will be appended after sequential file validation.

## Legacy transfer and dependencies
All unchecked design-token, multi-screen, touch/accessibility, navigation-test, full-suite/validator, 360/768/1280 visual and zero-simulation obligations from USER_AUTOMATIONS_CARD are retained above. Its release authorization remains a separate gate, not a completed implementation task. Original Action Log: 2026-10-25T20:00:00Z, Antigravity, authored five-file suite, claimed complete, evidence original folder. Audit found that completion unsupported by a recorded baseline; preserve original docs with supersession pointer.

SSSS_SKILL_PROPAGATION owns shared skill content, provisioning pin repair and preflight readiness. This tracker owns automation discovery/test repair and coordinates injected hook owner repair once, without duplicate implementation.

## Legacy requirement and finding mapping
Original source: `docs/projects/archived/USER_AUTOMATIONS_CARD/` (all five historical documents retained).

| Original ID / requirement | Surviving task | Status |
|---|---|---|
| USER_AUTOMATIONS_CARD A-001, FR-1 | Phase 3 scheduled/nodes/audit/run navigation and navigation tests | Pending |
| USER_AUTOMATIONS_CARD A-002, FR-2 | Phase 3 complete design tokens and binding, dark dashboard fit | Pending |
| USER_AUTOMATIONS_CARD A-003, FR-3 | Phase 3 44px targets, focus rings, keyboard arrow navigation, reduced motion | Pending |
| USER_AUTOMATIONS_CARD A-004, FR-4 | Phase 1 real state; Phase 2 owner CLI integration | Pending |
| FR-Legacy | Phase 3 replace copied template markup/metric strips/wrappers and synthetic timers; preserve only justified implementation | Pending |
| Architecture validation contract | Phase 4 actual owner validator with zero warnings and screen mounting/transitions | Pending |
| Original test/card-logic.test.mjs proposal | Meaningful owner card tests; current audit found actual tests at root/ui, no test directory | Pending; path selected from real owner layout |
| Original live visual/release phase | Phase 4 360/768/1280 dark dashboard review and separate release authorization | Pending |

- [ ] Verify keyboard arrow screen navigation, visible focus, selected-screen persistence and reduced-motion transitions.
- [ ] Verify actual owner validator reports zero warnings and replace legacy copied metric strips/wrappers/synthetic timers.

## Transferred from Total Recall core, 2026-11-05: dependencies

- SSSS and preflight (A-005, R5): the old `SSSS_SKILL_PROPAGATION` project is now part of the core launch plan. Its evidence is at `total-recall/docs/projects/archived/consolidated-into-total-recall-launch-plan/SSSS_SKILL_PROPAGATION/evidence/`, including the `registry-baseline.log` the Action Log cites.
- A-012 (validator) and A-013 (`PluginsPage` tests) are core work and moved to the launch plan as AUTO-12 and AUTO-13. Their boxes above stay as they were; the launch plan is where they close.
- A-011 (Google callback) is owned by the auth plugin and still blocks live dashboard acceptance here.

## RENAME-01 and DREAM-SCHED-01 — checkout batch

- [x] Audit current files and record both findings in all five project files before code.
- [x] RENAME-01: Rename all active plugin surfaces to `automations`. Preserve archived evidence and Action Log history.
- [x] DREAM-SCHED-01: Add the per-node 03:40 dream task and shell-free core handler. Keep decay within dream.
- [x] Verify manifest, rename, dream failure contracts and per-node real outcomes with specs.
- [x] Run `npx vitest run`. Review the diff. Leave commits to the harness.

Batch verification: `npx vitest run` passed 76 tests in six files on 2026-11-09. The core manifest validator returned `valid: true`, with no errors or warnings. The real dream handler returned exit 1 because installed core lacks `--all-brains`. It ran no dream cycle. This is the required compatibility failure. Fleet execution awaits the separate core change and plugin installation. The wider ALL_AUTOMATIONS project remains in progress.

- [ ] DREAM-TIME: `dream --all-brains` for every brain on a node must finish inside the host's 10-minute plugin limit, or run detached and record each brain's outcome (found 2026-11-09 when the installer rejected `timeout_ms: 1860000`).

## TASK-COVERAGE-01 — Plugin tasks run on every node
- [ ] Scheduler service healthy on cloud and MacBook
- [ ] `list` reports unplaced selected-node tasks
- [ ] Peer inventory 401 fixed at source
- [ ] Hermes health task placed
- [ ] One recorded outcome per task per node
## TASK-COVERAGE-01 — scoped checkout

- [x] Diagnose cloud and MacBook through read-only mesh commands. Record evidence and limits.
- [x] Report unplaced selected-node tasks with fixture specs.
- [x] Reconcile handled slots with outcome events with fixture specs.
- [x] Repair peer inventory credential use with fixture specs.
- [x] Pass the full `npm test` command and review the checkout diff.
- [ ] Fleet follow-up: repair remote runners, select a Hermes node, and prove one run per task per node. Remote writes are not authorized in this job.

Checkout verification: final `npm test` passed 94 tests in seven files at 20:49:53 UTC on 2026-11-09. Exit 0. Duration 10.39 seconds. `total-recall git diff --check` passed. The code-quality owner reports no repository config. The new specs use injected state and create no processes or files. This closes the scoped checkout work. It does not certify fleet execution.

## A-017 Scheduled failure receipt readback

- [x] Expose the selected failed task receipt in the local terminal and verify the existing OpenWiki receipt.

## ✅ Phase 5: Quick-start walkthrough

Goal: document the local workflow and capture evidence for the supported path.

- [x] DOCS-QS-01. Add an owner guide with command syntax, safe first run, expected result, and effect boundaries. [Quick start and screenshot](../../../QUICKSTART.md#local-verification).
- [x] Capture actual CLI or owner-fixture output and link it from the guide. [captured output](../../../evidence/quickstart-cli.png).

### Verification log

- 2026-11-21 — `node node_modules/vitest/vitest.mjs run cli.spec.mjs`. Thirty-three CLI tests passed with injected inventory and subprocess fixtures (exit 0).

## Action Log
| Timestamp (UTC) | Agent | Action / files or commands | Result | Evidence |
|---|---|---|---|---|
| 2026-10-30T03:34:47Z | Codex | Owner npm test before scoped changes | Exit 1; three own assertions pass, four injected suites fail | evidence/baseline.log |
| 2026-10-30T03:40:56Z | Codex | Core focused baseline after declared dependency restoration | 47 pass, one provisioning failure; shared dependency tracked | ../SSSS_SKILL_PROPAGATION/evidence/registry-baseline.log |
| 2026-10-30T03:48:02Z | Codex | Refresh context and preflight; inspect interrupted processes | ready:true; gate passes in core; no owned jobs remain | CLI outputs; audit §8 |
| 2026-10-30T03:49:36Z | Codex | Verify cloud/laptop SSSS status through mesh | Both reachable; registration/missing-install defects reproduced | SSSS audit §§5,10 |
| 2026-10-30T03:50:50Z | Codex | Source/test/host review and official Node/Vitest research | Completed audit; retained failures, scope and source contracts | ALL_AUTOMATIONS_AUDIT.md |
| 2026-10-30T03:59:16Z | Codex | Transfer original A-001–A-004, FR and validator obligations; archive entire predecessor suite with successor pointer | Five historical documents preserved; no duplicate active card tracker | /Users/gregoryiteen/github/tr-plugin-user-automations/docs/projects/archived/USER_AUTOMATIONS_CARD |
| 2026-10-30T03:59:16Z | Codex | Finish audit then author PRD, architecture, development plan and tracker sequentially | All five documents present; implementation stays pending | Project suite |
| 2026-10-30T03:59:16Z | Codex | Save Greg’s first-principles directive and apply to plans | Global invariant invariants-d4e014d9 saved; reuse requires demonstrated value | First-principles sections and Phase 1 tasks |
| 2026-10-30T03:59:29Z | Codex | Run project-management check-audit and suite structure checks | Pass for both requested suites; implementation/propagation remain pending | evidence/documentation-validation.txt |
| 2026-10-30T04:04:00Z | automation_ui | Review source UI, plugin card skill and backend normalized contract; record retain/replace decision in architecture | Replace card/panel implementation; retain external element/host contract only. Owner missing SSSS gate repaired by ssss agent. | Architecture UI implementation decision; owner preflight |
| 2026-10-30T04:01:44.450698+00:00 | Codex | Diagnose injected eval failure | Global registered hook is no-op; local fail-closed hook already implements useful contract; selective source/consumer repair planned | Global/local hooks and architecture decision |
| 2026-10-30T04:02:28.528352+00:00 | automations subagent | Record collector/CLI replace and owner API retain decisions; preflight now passes | Begin backend implementation under approved plan | Architecture backend decisions |
| 2026-10-30T04:03:31.080843+00:00 | Codex | Repair canonical/global and affected owner no-op hook, register source; add effect-based read authorization and rejection tests | Hook eval7/7 both; host route24/24 pass; initial test mock failures corrected before rerun | evidence/host-routes.log; evidence/global-hook-eval.log; evidence/owner-hook-eval.log |
| 2026-10-30T04:05:11.482422+00:00 | Codex | Attempt actual dashboard Google sign-in for live acceptance | Google rejects localhost callback; A-011 added to all project docs before fix | Browser observed redirect_uri_mismatch |
| 2026-10-30T04:05:30Z | automation_ui | Replace ui/card.js and panel, author DESIGN reasoning first; run owner UI suite | Ten meaningful UI tests pass; actual exit 0. Covers host errors, malformed data, escaping, filters, keyboard/reconnect, read races/disconnect, clipboard and source control confirmation. | evidence/ui-tests.log |
| 2026-10-30T04:06:00Z | automation_ui | Run full manifest+card battery | 17 pass, zero fail, zero warnings. Standalone --card reported zero checks due validator manifest-load defect; root notified for source repair. Live dashboard visual verification remains pending with root. | evidence/ui-card-validator.json |
| 2026-10-30T04:06:05.925371+00:00 | Codex | Triage UI-agent validator finding | --card skips loading manifest and runs no checks; documented A-012 before repair | record.mjs selection path |
| 2026-10-30T04:08:30Z | automation_ui | Verify actual sandbox contract; register card and panel from one standalone module, add screen bridge and inline target confirmation | No relative imports required by declared sandbox modules; native modal reliance removed. Twelve UI tests pass, exit 0. Live visual review remains root-owned. | evidence/ui-tests.log; ui/card.js; manifest panel module |
| 2026-11-05T01:20Z | Claude Opus 5.5 (Claude Code, Mac mini) | Moved `ALL_AUTOMATIONS` here from Total Recall core and recorded close-out items. | Plan documents only; no source changed | Core plan: `total-recall/docs/projects/in-progress/TOTAL_RECALL_LAUNCH_PLAN` |
| 2026-11-05T22:26Z | Codex | Audit current source and CLI contract, then rerun isolated owner suite | Initial runner assumed a test directory. Corrected invocation passed 33 tests in four suites. Authenticated runtime, actual task transitions and packaging remain open. | [A-014–A-016](ALL_AUTOMATIONS_AUDIT.md#cli-and-adapter-reassessment-2026-11-05) |
| 2026-11-05T22:36Z | Codex | Validate three active audit suites and inspect the offline package | All three audits pass. Capability import and declaration verified. Pack inventory includes one UI spec. | [Audit](ALL_AUTOMATIONS_AUDIT.md) |
| 2026-11-05T23:41Z | Codex | A-014 repair guarded pending-only cancellation and excluded owner UI tests from the package | 34 isolated tests. Real core VFS in a disposable queue cancelled a pending task and refused a claimed task. Installed local inventory returned 935 records, seven source categories covered and agent-platforms unsupported. The active daemon offered no unsafe cancellation controls. A fresh scheduled catalog receipt remains open. Manifest, project audit and offline package gates passed. | [Owner evidence](ALL_AUTOMATIONS_AUDIT.md#cli-and-adapter-reassessment-2026-11-05) |
| 2026-11-08T10:13Z | Codex | PW-27 audit and plan for authenticated native Home | Existing four-operation CLI and actual control ledger inventoried. Authoring and verification in isolated owner checkout. | AUDIT, PRD, ARCHITECTURE, DEVELOPMENT_PLAN |
| 2026-11-08T10:51Z | Codex | PW-27 inventory JSON disclosure audit and plan | The authenticated iframe denies programmatic clipboard writes. Implement manual selection inside the owner panel and verify opening, closing and refresh. | [Owner audit](ALL_AUTOMATIONS_AUDIT.md) |
| 2026-11-08T10:53Z | Codex | PW-27 verify inventory JSON selection | All 34 owner tests pass. The pinned candidate recorder passes 12 checks. The preview serves the new disclosure without a clipboard API call. | `ui/home.js`, `ui/automations.spec.mjs`, authenticated Home module GET |
| 2026-11-08T10:59Z | Codex | PW-27 shared capability audit and plan | Record the installed Mesh node inventory, remove the unsupported Auth brick declaration and retain session verification. | [Owner audit](ALL_AUTOMATIONS_AUDIT.md) |
| 2026-11-08T10:59Z | Codex | PW-27 verify shared capability metadata | The pinned Creator manifest, reuse and Home recorder passed all 14 checks. The preview reports the owner enabled with Mesh node discovery and Auth session verification. | `plugin.json`, `record.mjs --manifest --reuse --home`, authenticated plugins GET |

| 2026-11-09T08:45Z | Claude Code | A-015: traced failed system-monitor cleanup to the core plugin-task scheduler (single-string argv, forced 60 s timeout, records written to the source checkout's brain, stale last_run). Recorded Greg's rule that scheduling belongs in this plugin. No code changed | Root cause from `plugin.task_run` event in ~/github/total-recall brain vault: "Unknown subcommand 'cleanup --auto --json'" | AUDIT A-015 |
| 2026-11-09T08:55Z | Claude Code | A-015 done: scheduler moved into this plugin (`scheduler.mjs`, `cron.mjs`, `runtime.daemon: ["scheduler"]`, v1.1.0) with argv split, declared timeouts, global-brain records, failure tail in the log and operator alert. Bundled as a Total Recall default plugin. Core deleted `plugin-tasks.mjs`, `plugin-tasks.spec.mjs`, `plugin-cron.mjs`; core keeps only a generic `startPluginDaemonServices()` hook | Owner suite 51/51 (17 new scheduler specs). Core suite 384 files / 3007 tests green. Daemon restarted: "Plugin daemon services started: user-automations:scheduler", scheduler for /Users/gregoryiteen, first tick ran creative-search, dsh, system-monitor sample ok. `list` shows today's last_run (was 2026-10-24). Real runner with split args: `cleanup --auto --dry-run --json` exit 0, timeout 600000 ms. First real scheduled cleanup: 2026-11-10 03:30 | scheduler.spec.mjs; core vitest; daemon log; user-automations list |
| 2026-11-09T19:29:57Z | Codex | Read task context, five project files, manifest, CLI, README, specs and runtime adapters. Read project, plugin, test and quality skills. Run context, startup check, plugin info and git-sentinel audit. Review official Node docs. Save the directive with Total Recall. | Context ready. Tree clean. Server process unverified. No service changes. | CLI outputs; scoped audit |
| 2026-11-09T19:29:57Z | Codex | Add RENAME-01 and DREAM-SCHED-01 audit, requirements, architecture, plan and tracker tasks in order. | Documentation complete before code. Core and fleet changes remain separate. | All five project files |
| 2026-11-09T19:30:13Z | Codex | Read core dream command, recall cloud mesh and list mesh nodes through Total Recall. | Old core ignores unknown dream flags. Add a help support check before execution. | Core dependency source; CLI help |
| 2026-11-09T19:35:04Z | Codex | Hand-edit manifest and UI. Rename package, CLI, peer route, usage, specs and active docs. Add dream handler. Select the newest real task event. Move three old evidence files to the archive. Shorten the saved directive through Total Recall. | Rename complete. Gate retained. No core or repository name changes. No separate decay task. | Changed source; archive README |
| 2026-11-09T19:35:28Z | Codex | Run npx vitest run. Run the real dream handler against installed core. Read quality config. Scan for the old namespace. | 75 tests pass in six files. Real handler exits 1 and explains missing --all-brains. No quality config declared. Old namespace remains only in archives and Action Log history. | Vitest and CLI output |
| 2026-11-09T19:36:22Z | Codex | Review git-sentinel diff and audit. Inspect the runner child and manifest validator. Refresh ready task context. Try plugin-library discovery. | No conflicts or staged changes. Plugin-library ids are not installed. One guessed manifest source path was absent; plugin-loader contains the validator. No changes outside this checkout. | Owner CLI output; dependency source |
| 2026-11-09T19:37:00Z | Codex | Add a failed-brain exit-code assertion. Add an archive index and fix the active baseline link. Update tracker task states. | Final verification pending after this source change. | CLI spec; project docs |
| 2026-11-09T19:37:12Z | Codex | Run the core manifest validator and final npx vitest run. Recheck git-sentinel audit and active namespace matches. | Manifest valid with zero errors and warnings. All 76 tests pass in six files. No conflicts, staged changes or new commit. Old namespace matches only Action Log history outside archives. Test fixtures cleaned by the suite. | Validator, Vitest and git-sentinel output |
| 2026-11-09T19:37:45Z | Codex | Save verified results with Total Recall. Close the scoped tracker tasks and reconcile this Action Log. | Checkout batch complete. No install, deployment, commit or push. Installed core compatibility limit remains explicit. | Project memory fact; batch verification above |
- `2026-11-09T20:50Z` — Claude Code (Opus 5.5), Mac mini. Merged the rename and dream branch (meta-harness/route-mw9nl7k5-1-codex). The installer rejected `dream` `timeout_ms: 1860000` (limit 600000). Set 600000; added a spec that validates plugin.json with core's `validateCardContract`; opened DREAM-TIME. 77/77.
- `2026-11-09T21:50Z` — Claude Code (Opus 5.5), Mac mini. TASK-COVERAGE-01 added from the Total Recall unused-features audit (core TOTAL_RECALL_LAUNCH_PLAN/evidence/unused-features-2026-11-09.md) and Greg's review. Audit, PRD, architecture, plan and tracker written. No code yet.

| Timestamp (UTC) | Agent | Action / files or commands | Result | Evidence |
|---|---|---|---|---|
| 2026-11-09T20:42Z | Codex / Metaharness | Read ready task context, test and quality skills, all five plan files, owner CLI help, package, manifest, adapters, inventory and scheduler. Run `total-recall git status --short`, recall, mesh nodes and plugin library. | Clean initial tree. Supplied TASK-COVERAGE-01 section is absent in this checkout. Restored its scoped requirements in all five files before source edits. Preflight was already acknowledged; did not rerun it. | Five-file TASK-COVERAGE-01 sections; CLI output |
| 2026-11-09T20:43Z | Codex / Metaharness | Run read-only mesh exec on cloud and MacBook: version, daemon status, plugin list and local task inventory. | Cloud v3.43.3 reports PID 2194546 running; systemd unit absent. MacBook v3.44.0 reports daemon not-started. Both reject the new namespace and accept the prior installed command. Cloud has ten declarations; MacBook has twelve. No remote state changed. | [Diagnostic evidence](TASK_COVERAGE_01_EVIDENCE.md) |
| 2026-11-09T20:44Z | Codex / Metaharness | Read installed mesh transport, plugin-store, peer routes and auth contracts. Search official Node docs. Read local inventory through the owner CLI. | Local inventory reproduces HTTP 401 on both remote nodes. Plugin incorrectly supplies a mesh token to a PAT route. Canonical placement is omitted by describePlugin. Handled slots are not matched to outcomes. No core or auth changes needed. | Audit TASK-COVERAGE-01; adapters.mjs; inventory.mjs; official Node fetch docs |
| 2026-11-09T20:47Z | Codex / Metaharness | Edit adapters.mjs and inventory.mjs. Update inventory fixtures and add task-coverage.spec.mjs. Run full `npm test` in this checkout. | 94 tests pass in seven files, exit 0. Fixtures cover unplaced/unknown/disabled tasks, canonical selection, unmatched and exact-slot outcomes, node isolation, fixed mesh reads, transport failures and partial metadata. No real credentials, remote execution or machine state in specs. | Vitest run at 20:47:25 UTC, duration 6.60 s |
| 2026-11-09T20:48Z | Codex / Metaharness | Read remote daemon logs through mesh exec. Read code-quality config. Review source diff and retry `total-recall git diff --check` after a transient hook input EAGAIN. | MacBook last runs are October 30, then SIGTERM and EMFILE. Cloud log reports no entries. Old MacBook logs also report missing GitHub read:org scope and a refused cloud secrets endpoint. These are outside this item and remain unchanged. Quality config is null. Diff whitespace check passes. | [Diagnostic evidence](TASK_COVERAGE_01_EVIDENCE.md); owner CLI outputs |
| 2026-11-09T20:50Z | Codex / Metaharness | Clarify task evidence and peer transport in README. Format the changed adapter. Add diagnostic evidence and complete the tracker. Run final full `npm test` and diff whitespace check. Save a confined project fact through Total Recall. | All 94 tests pass in seven files, exit 0. Whitespace check passes. Fact indexed as fact-3ec3d6a0-5ad7-4436-aa4f-bd8ca1179159. Scoped items close after specs pass. Fleet work stays open. No install, remote write, commit or push. | Final Vitest output; Total Recall operation e8f387b7-37ff-42b8-91b5-cc9d54f300b9 |

| 2026-11-09T19:17Z | Codex | Audited the installed scheduler, SSSS event and CLI projection. Opened A-017 in sequence and saved project memory facts-e93d978c. | Baseline 51/51 at 5ea5397. The Nov 9 noon refresh failed. The existing show operation exposes exit status only. | [A-017 audit](ALL_AUTOMATIONS_AUDIT.md#a-017-scheduled-failure-receipt-readback) |
| 2026-11-09T19:22Z | Codex | Verified the local terminal receipt through the native host child runner and ran the full Mac mini owner suite. | 53/53 passed. The noon run exited 1 after 185.55 s without timing out. Its 2 KB output tail excluded the Total Recall row. Manifest contract passed. The two native Home migration checks fail identically at the untouched base. | A-017; candidate `cli.spec.mjs` and `inventory.spec.mjs` |
| 2026-11-21T07:54:30Z | Codex | DOCS-QS-01 owner README, guide, local command, and linked capture | Thirty-three CLI tests passed with injected inventory and subprocess fixtures (exit 0). | [Quick start and screenshot](../../../QUICKSTART.md#local-verification) · [captured output](../../../evidence/quickstart-cli.png) |

### 2026-11-30 routine failure recovery

- [x] Correlate scheduled failures, alerts, and actual task receipts.
- [ ] Verify per-task incident handling and alert delivery once recovery attempts fail.
- [ ] Verify the installed daemon and keep unresolved owner failures visible.

- `2026-11-30T18:18Z` | Codex | Read scheduler and installed receipts. Verified Mac mini Git current, cloud Git behind, Suno retained last good index, and automatic agent responder absent from the installed alert plugin.

- [x] Confirm 74 Dream targets and the competing inner and outer timeouts.
- [ ] Deliver resumable bounded slices and verify scheduled progress.

- [x] Full owner gate passed after adding bounded Dream slices and routine incident escalation.
- [x] The Mini daemon was reloaded and logged the start of the linked Automations scheduler. Manual checkpoint readback uses the global brain and records the timed-out global attempt.
- [ ] Verify a full cycle with the Core performance correction and observe the next scheduled retry and escalation outcomes.

- `2026-11-30T18:43:44Z` | Codex | First live probe checkpointed timeouts in project scope. Switched the scheduled CLI to the global checkpoint used by the daemon, retested and verified the live failure receipt. The full nightly cycle remains open.

### November 30 fleet inventory repair

- [x] Reproduce the fleet read timeout and identify the late source filter and unsupported provider projection.
- [x] Scope collectors and peer requests, verify source isolation, and expose the owner’s managed process status.
- [x] Verify the installed 1.4.2 candidate on each reachable peer and recheck the main brain’s fleet view.
- [x] Verify Linux user timer coverage from the Mini after the session-bus repair.
- [x] Verify full inventory retains the same Linux operating-system records as the source-only read.

- `2026-11-30T23:56Z` | Codex | Audited the installed Mini read and the source. Full read recovered on isolated retry, but concurrent filtered requests reached the same full inventory path. Confirmed the MetaHarness process manager exposes real records. The launch plan carries the full fleet and native wake acceptance requirements.
- `2026-11-30T23:59Z` | Codex | Ran both configured owner checks against the isolated 1.4.2 candidate. All 123 tests passed across nine suites and plugin compliance reported zero findings. A live local candidate read returned two locally owned terminal records through the installed MetaHarness owner. The rollout will include the already-running Mini scheduler and Dream changes to preserve that behavior on the candidate.
- `2026-12-01T00:02Z` | Codex | Verified identical 1.4.2 installs on the Mini, MacBook and cloud. All eight concurrent source queries returned within 19.02 seconds, and the unfiltered inventory completed in 12.03 seconds. Four locally owned MetaHarness process records projected from the three nodes. The SSH probe proved the cloud could read user timers with systemd's local user bus.
- `2026-12-01T00:05Z` | Codex | Verified 1.4.3 from the Mini. All 125 tests and plugin compliance passed. The installed operating-system inventory completed in 4.88 seconds, reported `ok` on each reachable host and showed the cloud's active and disabled user timers. The Mini also retrieved all four managed MetaHarness process states in 3.21 seconds.
- `2026-12-01T00:10Z` | Codex | Isolated the full cloud read's missing 36 system timers. The OS collector returned all 59 records alone and alongside each other source except plugin tasks. The paired source run returned 23 OS records with an apparent success, reproducing the child deadline and output-draining issue.
- `2026-12-01T00:15Z` | Codex | Verified Automations 1.4.4 after 128 tests and the compliance check passed. The three installed fingerprints matched. The Mini's full and source-only fleet reads returned identical OS record IDs and `ok` coverage on cloud (59), MacBook (771) and Mini (928), taking 14.64 and 4.90 seconds. A concurrent comparison during the cloud install reported a peer timeout without claiming full coverage.

- 2026-12-01T08:06Z | Codex | Fleet clean-tree sweep. The pre-integration snapshot passed both owner gates. Fast-forwarded across seven upstream commits, preserved the newer fleet inventory and scheduled command behavior, and integrated the quick-start capture, composed-command project records and current brain pin. The resolved tree is gated separately.
- 2026-12-01T08:07Z | Codex | Both full owner gates passed on the integrated candidate. Retained the two refresh receipts and the checkpoint as ignored local files. The staged changes keep versioned OpenWiki generation markers.
- 2026-12-01T20:11Z | Codex | Recorded A-027 and A-028 in the audit and plan. The Telegram failure receipt contains a successful child exit after the runner deadline. The owner quality gate was occupied by a live job. Timeout normalization, regression tests and live install verification are open.
- 2026-12-01T20:18Z | Codex | Reproduced A-029 in a fleet read while the cloud returned 93 records over Mesh. The timeout and scoped lookup implementation passed all 131 tests and plugin compliance. Added peer drain order to the plan.
- 2026-12-01T20:19Z | Codex | Verified Automations 1.4.7 on the Mini. The full quality gate passed and the owner suite passed 132 tests. Covered the exit-0 timeout, historical receipt normalization, source-scoped lookup and authenticated peer drain order.
- 2026-12-01T20:40Z | Codex | Verified tag v1.4.7 at `dbc0192` and the live Mini install. The Telegram deadline now reads exit 124 with child exit 0, and subsequent slots returned idle with exit 0. Repeated fleet reads returned seven covered cloud and MacBook sources. The MacBook uses the remote daemon and has no local daemon. The first install reported pending SSSS recovery during compilation. A later global drift check passed.
- 2026-12-01T20:40Z | Codex | Reproduced the failed Jobs binding by ID. | The approved source belongs to Portfolio Site. The original receipt reports no registered command in the bound workspace. Manual readback alternated between a missing registration and changed approval. The owning workspace is excluded from this repair.

- 2026-12-01T20:55:12Z — Codex verified the scheduled-maintenance refresh to SSSS 0.14.8 in the manifest, lockfile and installed engine. The full test suite and plugin compliance passed. This dependency-only commit keeps the current plugin version.

- 2026-12-01T21:03:44Z — Codex. Fleet status at 21:00Z showed seven supported sources healthy on each reachable node. A read-only Metaharness audit confirmed there is no manifest-task rerun CLI and no manual command writes its cron receipt. The Mini SSSS repair verified 69 of 72 stale receipts. The three remaining receipts belong to excluded checkouts.

- 2026-12-01T21:12:20Z — Owner and scaffold evidence
- Codex verified SSSS 0.14.8 on all 34 audited owner main branches and all 37 Mini shared consumer manifests. The owner gate commands passed. Mesh and OKF needed their locked development trees restored on the Mini. The Mini independently verified 69 repaired scaffold receipts and skipped three excluded checkout paths. Released the pin updates through the owners’ main branches and committed the automatically refreshed CLI-first instructions in 24 owners.
- Codex ran `total-recall git unmerged` in each audited owner. These 13 existing branches and worktrees hold work outside the audited main branches:
  - 2 branches or worktrees hold work not in the default branch: ~/github/tr-plugin-ai-models: branch meta-harness/route-mwkarb3q-1-claude (+1); branch meta-harness/route-mwkarb3q-2-codex (+2).
  - 2 branches or worktrees hold work not in the default branch: ~/github/tr-plugin-auth: branch codex/auth-credential-maintenance-candidate (+2); branch meta-harness/route-mx2ebm7c-1-codex (+1).
  - 4 branches or worktrees hold work not in the default branch: ~/github/tr-plugin-automations: branch meta-harness/route-mwkart9j-1-claude (+1); branch meta-harness/route-mwkart9j-2-codex (+2); branch meta-harness/route-mwkazs7v-1-claude (+1); branch meta-harness/route-mwkazs7v-2-codex (+2).
  - 1 branch or worktree hold work not in the default branch: ~/github/tr-plugin-design: branch wip/sweep-2026-12-01 (+1).
  - 1 branch or worktree hold work not in the default branch: ~/github/tr-plugin-domains: worktree ~/Documents/Codex/2026-11-20/task/domains-billing-review (5 uncommitted).
  - 1 branch or worktree hold work not in the default branch: ~/github/tr-plugin-embeddings: branch wip/sweep-2026-12-01 (+1).
  - 1 branch or worktree hold work not in the default branch: ~/github/tr-plugin-meta-harness: branch meta-harness/route-mwvu17bz-1-dsh (+1, not pushed).
  - 1 branch or worktree hold work not in the default branch: ~/github/tr-plugin-skill-manager: branch fix/skip-missing-skill-root (+2).

- 2026-12-01T21:19:21Z — Codex verified installed SSSS 0.14.8 in 37 of 37 Mini consumers and 35 of 35 MacBook consumers, including every matching declaration. Cloud DSH still declares 0.14.5. Its linked checkout is five commits behind with local changes in `cli.mjs` and `plugin.json`, so the owner fast-forward refused. A separate cloud rollout job is completing the remaining eligible installs.

- 2026-12-01T21:41:26Z — Codex completed the interrupted clean-worktree pass. Pushed the automatic Total Recall development dependency refresh to 3.52.16 across 35 owner mains after checking each manifest, lockfile and registry integrity. Six owner suites passed serially. When a second session started testing, the remaining owners used their earlier passing suites and fresh plugin compliance checks. A separate Codex session is actively changing the excluded lesson-fix dispatch path in the Metaharness worktree.
- Codex verified at 21:39Z that seven sources on the Mini, MacBook and cloud were healthy. Managed agent-platform coverage remains partial. The Mini monitor passed at 21:36Z and Telegram was idle with exit 0 at 21:38Z. Docs refresh, Git maintenance and harness maintenance passed their direct live runs. The daily cron receipts remain from before the repairs. The Jobs composed binding still points to the excluded Portfolio Site workspace.

- 2026-12-01T21:43:12Z — Codex verified the finished SSSS rollout from each live plugin inventory. All 108 engine declarations are 0.14.8. The Mini verified 37 direct installs, the MacBook verified 35 and the cloud verified 34. Cloud Deploy and Domains declare 0.14.8 and have no direct dependency tree. Cloud DSH fast-forwarded to owner main and its headless health check passed. The cloud Plugin Manager installed from owner Git and completed its inventory compile. Both declared and resolved 0.14.8.

- 2026-12-01T21:47Z — Codex. Followed the saved Dream checkpoint to per-brain ingestion and surface compile logs. The Automations worker owns continuation and the Core cycle owns per-brain work.

- 2026-12-01T22:01Z — Codex. Automations 1.4.9 passed 140 tests. Covered checkpoint migration, overnight continuation, cancellation provenance, and successful scheduled commands that return a review request.

| 2026-12-04T09:05:00Z | Codex worker | Read the five documents in order, checked OpenWiki and Total Recall, traced implementation and callers, and recorded four dispositions before source changes. | Clean base `0125992c483f152188a2a555e4d65effcfdc30f6` on Gregory's Mac mini. The installed CLI is a separate 1.4.9 owner link. Found A-030 in the current panel. | [Audit](ALL_AUTOMATIONS_AUDIT.md#first-principles-reassessment-2026-12-04) |
| 2026-12-04T09:05:00Z | Codex worker | `total-recall code-quality gate list --json`; `total-recall code-quality run full`; corrected to `total-recall code-quality run --tier full --repo "$PWD" --json`. | Configured fast plugin compliance and full npm test. First invocation returned usage (2). Corrected invocation returned 3 while a machine-wide gate was running, PID 30552. | Machine-wide lock diagnostic. No passing gate claimed from either attempt. |
| 2026-12-04T09:09:39Z | Codex worker | Compared the IDs emitted by `meshAutomationInventory` with the hashes matched by `cancelAutomation`; inspected the pinned Core conditional task transition. | Found A-031 before modifying the task adapter. Existing Core can conditionally cancel pending state, but the caller must supply the same node identity that inventory uses. | [A-031](ALL_AUTOMATIONS_AUDIT.md#first-principles-reassessment-2026-12-04) |
| 2026-12-04T09:11:36Z | Codex worker | `total-recall code-quality plugin-check` | Exit 1. The 1.4.8 frontmatter in `skills/automations/SKILL.md` disagrees with manifest 1.4.9. Recorded A-032 before editing the skill. | [Audit](ALL_AUTOMATIONS_AUDIT.md#first-principles-reassessment-2026-12-04) |
| 2026-12-04T09:06:46Z | Codex worker | `total-recall automations list --local --json`, `list --local --source plugin-tasks --json` and `list --local --source daemon --json` on the separate installed plugin link. | Full and plugin-task reads exited 1 at the 60-second runner deadline. Daemon scope exited 0 with 18 records and `ok` coverage. | Installed 1.4.9 fingerprint `01ad9c2178ea086f8bae2b01fb7a9c3c24380acac6b232b1ad2ce12a5ca086d1`, marked modified since install. Fingerprint is distinct from worker source. |
| 2026-12-04T09:08:32Z | Codex worker | Candidate reader using pinned Core 3.52.20 `runPluginCommand`; `npm pack --ignore-scripts --json --pack-destination <temporary-dir>` and import of extracted manifest capability. | The ad hoc runner's first descriptor lacked `pluginsDir`; reran with the discovered install descriptor and checkout module. Help and scoped list/show/status exited 0, invalid source exited 1. Daemon records and counts matched at 18. The package contained 26 entries and the extracted capability returned one real declaration with `ok` and `unsupported` coverage. Temporary package removed. | Candidate checkout on base `0125992`; package integrity at this point `sha512-dlKneeQd+9FEbjf6VCwPQQJKnw9W0S3QgzgAtLxCumQ/x60VOaC//c11X3mtmalnqmTRtcfzpxw58teLc5k9nQ==`. Vendoring, installation, rollback and freshness remain open. |
| 2026-12-04T09:12:25Z | Codex worker | `node --input-type=module` through `cli.mjs#run`, real Mesh-shaped local ID and pinned Core `task-envelope` integration in an isolated queue. | First smoke assertion assumed the worker's pinned Core returned an address; it returned hostname. Corrected the fixture to supply a Mesh self address. Exit 0 for listed cancellation and saved state, stale/foreign/claimed rejection, and one winner racing the scheduler's conditional claim. Queue cleaned in `finally`. | Candidate adapter SHA-256 `acb99d21632008c3d9908102dcd1d8c58a72f2b73df573e8ec7df7be6069a048` and inventory SHA-256 `3b6bd4a75a792597f331a7a45275f7bc6514c8672532d55900be247ee21808e7`. |
| 2026-12-04T09:13:59Z | Codex worker | `total-recall code-quality run --tier full --repo "$PWD" --json`; `total-recall code-quality report --json`; `total-recall code-quality report raw test`. | Multiple attempts returned 3 while another Mini gate held the lock. Acquired it at 09:12:32Z. Plugin compliance exited 0, Vitest exited 1 with 143 passed and two existing scheduler tests timing out at 10 seconds. Eight suites passed, including the new inventory and Home cases. Full gate exited 2. | Mini receipt `5a9bf94c-d71d-4525-b098-2bcdd28badeb`, base `0125992c483f152188a2a555e4d65effcfdc30f6`, dirty source. Home SHA-256 `b99b084c01a04e4fd2a574e424aab8874b9a957eb74f3726eb529c16f3e3945f`. |
| 2026-12-04T09:14:03Z | Codex worker | Read-only A-033 adapter timing and `node .agent/skills/project-management/scripts/check-audit.mjs docs/projects`. | Adapter trace returned 124 after 45 seconds while replaying VFS events. The project audit validator passed ALL_AUTOMATIONS; repo-wide exit 1 was for the separate COMPOSED_COMMAND_AUTOMATIONS audit. A distinct active November card tracker still has a dashboard dependency; October evidence remains archived. | [A-033 and R7](ALL_AUTOMATIONS_AUDIT.md#first-principles-reassessment-2026-12-04) |
| 2026-12-04T09:18:28Z | Codex worker | Creator `record.mjs . --scaffold --json` and a final `npm pack --ignore-scripts --json --pack-destination <temporary-dir>` inspect. | Scaffold 8 pass, 0 fail, 0 warn. Final tarball has 26 entries, the expected Home and capability modules, and skill/manifest version 1.4.9. The temporary package was cleaned. | Package integrity `sha512-e00ZZtEnfgvuQ9tYpp+ncgMGsrGpj+eclP8BfAIWI4TaJYo/yMEJPQlqS87dZ+NgqS3cTLPJ1ifGaXFMI0dBHA==`. |
| 2026-12-04T09:18:36Z | Codex worker | Creator `record.mjs . --home --json`; `total-recall git unmerged` and read-only branch review. | Home recorder exited 1 with 12 pass, 1 fail, 1 warn. Missing operation blocks are A-034; the initial invocation lacked a pinned manifest validator and was retried with the pinned host. Found three pre-existing unmerged commits `51bf786` (Home blocks), `6b10469` (research queue retirement) and `d7aa1a5` (composed command follow-up). | Current changes belong to the worker checkout. Integrations, commits and landing belong to the harness review path. |
| 2026-12-04T09:19:38Z | Codex worker | `TOTAL_RECALL_BIN="$PWD/node_modules/total-recall-brain/bin/total-recall.mjs" node <plugin-skill>/scripts/record.mjs . --home --json` and negative Home validator probes. | Pinned check returned 13 pass, 1 fail, 0 warn. The failure was missing page blocks. Both missing and malformed manifests returned 1 with an actual manifest failure. The scoped scaffold run above passed. | A-012 verified independently of A-034 operation coverage. |
| 2026-12-04T09:19:38Z | Codex worker | `total-recall skill list`, current checkout skill inspection and `total-recall plugin info meta-harness --json`. | The owner SSSS skill is present and listed. Operator acknowledged preflight for this checkout. A-016 remains open: the recent model and harness maintenance slots are declared, and handled markers alone cannot prove daemon outcome or artifact freshness. | SSSS provisioning evidence stays with its owning project. A-033 blocked local scheduled receipt inventory. |
| 2026-12-04T09:22:51Z | Codex worker | `total-recall git show 51bf786:ui/chunks/<file>` and `total-recall plugin chunks validate <file> --plugin-dir <temporary-owner-root> --json`. | First probe used the wrong fixture path. With the two files under a temporary `ui/chunks` and the current manifest, both exit 0. One covers schedule, run and unschedule, and the other covers place. Temporary files cleaned. | The A-034 branch is a validated source for integration review. Current Home status stays open until the blocks land and are verified in the installed dashboard. |
| 2026-12-04T09:22:51Z | Codex worker | Retried `total-recall code-quality run --tier full --repo "$PWD" --json` after the first run. Verified the Mini lock owners and ran `total-recall git diff --check` and `total-recall git rev-parse HEAD refs/remotes/origin/main`. | The follow-up gate was unavailable while other live checks owned the machine lock, first PID 23919 and then PID 48978. Diff check exited 0. Worker HEAD and observed origin/main remain `0125992c483f152188a2a555e4d65effcfdc30f6`. | Candidate source diff SHA-256 `6c0d616c34c4a288b9a9b6eebd09275675c3041e0177e21930d7d8232992ec27`. No new landed revision. Outstanding acceptance includes A-033 inventory, A-016 catalog receipts and freshness, A-034 Home coverage, authenticated dashboard breakpoints, host integration gates, packaging lifecycle and release approval. |
| 2026-12-04T09:23:26Z | Codex worker | `node --test .agent/skills/project-management/evals/project-management.test.mjs` on the Mini. | Exit 0, 7/7 pass, including the local hook's missing-audit failure. The owner Vitest gate ran the nine intended suites separately. | Current owner hook evaluation and previous [global hook evidence](evidence/global-hook-eval.log). |
