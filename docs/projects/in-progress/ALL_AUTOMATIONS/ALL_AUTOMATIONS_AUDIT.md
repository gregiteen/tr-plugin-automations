# ALL_AUTOMATIONS — Audit

## SAFE-RESUME-01 — missed slots and resume preview (2026-12-18)

Plugin-manager `audit-lifecycle` on the Automations checkout reported `brainAndSsss` and `gitStatus` failures. Root cause of `brainAndSsss`: the project-scoped `.agent/skills/ssss` portable core and scaffold receipt are stale against `@gregiteen/ssss-cli` 0.18.0 (the global scope is current). Root cause of `gitStatus`: dependency pins moved to ssss-cli 0.18.0 / total-recall-brain 3.52.29 but were not committed. Separately, the 2026-12-17 queue-reset requirement ("skip historical missed schedule slots by default… explicit operator-approved resume preview… prohibit automatic replay") was documented as an unimplemented safeguard, and the scheduler still ran a missed slot within 24 h. Live inventory on the Mini at 03:42 UTC showed `complete:false`, 3 pending queue tasks, 1 unplaced `project-manager:fleet-observe` task and 983 cancelled records.

## Queue reset and safe-resume requirements — 2026-12-17

Queue reset verified 2026-12-17: 85 pending records and one abandoned in-progress MacBook lesson-review archived using owner cancellation, with original body/payload evidence hashes preserved. Mini 54 lesson audits, 26 CLI curation, 4 rule compaction; cloud 1 onboarding. 636 lesson references, 629 distinct by brain binding. MacBook zero-byte orphan lock had no open descriptor or owner PID and matched the task filename hash; SSSS owner protocol recovered it after preserving a copy. No jobs dispatched.

## A-030 — release and fleet acceptance (2026-12-17 22:37 UTC)

Private release 1.4.18 commit cc53a592059bcb43f171d638ab7d2a1dd01bdc0f confirmed on origin/main; 165/165 tests and two clean-source quality gates passed. Mini live schedule source 4.687s, full inventory 8.700s/1285 records, Storage backup-health 7.135s. MacBook installed the exact revision, retained prior source and compiled surfaces, but Automations remains inactive and stale Core 3.52.25 server returns instructions HTTP 500; server ensure refused outside LaunchAgent. Cloud 1.4.14 replacement refused because of installed hash drift. All 86 inspected regular nondependency files match owner history (50 current, 36 historical). No unknown files found in that inspected set. Core guarded replacement source is documented in TOTAL_RECALL_LAUNCH_PLAN; not yet released.

## A-030 — full inventory performance (2026-12-17)

The local full inventory and plugin-tasks source exceeded the 60 s runner limit; all seven other sources completed in under two seconds. Full installed-plugin hashing alone took 28.493 s on the Mini, while replaying 1.43 million global SSSS events took 3.989 s. Compact schedule projection returned 36 records in 586 ms. The inventory needs validated declarations and task records, not unrelated installed-byte hashes.

## COMPOSE-RECOVERY-04 — owner receipt reconciliation (2026-12-17)

Prior composed checkpoints preserve correlation but no owner recovery command is bound. The scheduler discards child stdout; unconfirmed outcomes can be replaced by later slots. Owner recovery must use a separately registered read command, pinned at schedule approval, and never call the original execution adapter.

## COMPOSE-RECOVERY-03 — correlated invocation identity (2026-12-17)

The existing pre-dispatch checkpoint consumes the slot but lacks an invocation ID, and later slots can replace its provisional review. CRM receipts require an exact run UUID and UTC month. Core runner supports explicit argv, but correlation metadata must not become authorization or carry seller data.

## COMPOSE-RECOVERY-02 — approved execution deadlines (2026-12-17)

COMPOSE-RECOVERY-02: binding runner hardcodes 110000 ms; scheduled outer run limit is 125000 ms. Longer owner-approved composed operations cannot finish. Binding args are stored as JSON and are unsuitable for private input. Avoid a generic Auth secret broker: private inputs must be resolved in the authorized composed owner, not passed as stored argv or copied into diagnostics.

## COMPOSE-RECOVERY-01 — pre-dispatch checkpoint (2026-12-17)

GRO integration audit: scheduled composed bindings persist their handled slot after dispatch. A daemon interruption can replay the same slot despite an external operation having committed. Core 3.52.27 patchPluginRecord persists via patchVfsDocument; it is not a compare-and-swap. Scope the initial repair to composed bindings on the single scheduler; no distributed exactly-once guarantee.

## Scheduled timeout follow-up (2026-12-01)

| Finding | Priority | Evidence | Disposition |
| --- | --- | --- | --- |
| A-027 | P1 | The Mini's 19:20:48Z Telegram receipt contains an `idle` JSON body, a 30-second runner timeout and child exit 0. The scheduler copies that exit code into a failed task outcome. Later idle slots are recorded independently. | Persist the timeout as exit 124 and keep the child's exit code in the local failure receipt. Apply the same rule when reading earlier timeout receipts. |
| A-028 | P2 | A local single-record lookup exceeded its 25-second CLI budget while the VFS event list and, without an explicit source, unrelated sources were included. | Query only the ID's source. Retain the terminal requirement for failure receipts. |
| A-029 | P1 | The 20:17:23Z fleet inventory reported cloud HTTP 503 while an authenticated mesh command returned all 93 cloud records. The fleet collector holds open SSH child pipes while its own synchronous VFS scan runs. The MacBook independently reports remote daemon placement and no local daemon. | Drain peer results before starting the local scan. Retain the metadata fallback and the MacBook's actual placement. |

The fix uses the existing runner and VFS events. It introduces no external service or data migration. The full quality gate was occupied by a live process during baseline reproduction.

> **Project Prefix**: `ALL_AUTOMATIONS`
> **Kanban State**: 🏗️ In Progress
> **Author**: Codex
> **Date**: 2026-10-29
> **Audit Status**: Complete
> **Audited commit**: 8a32e2ee7834e918c1c2e75204f913b23946ac15

---

## 1. Scope and method
Audit completed 2026-10-30 UTC for Greg’s request: improve the automation plugin across its function, keep Composable CLI separate, and represent all automations rather than plugin cron declarations alone. Owner: this checkout, HEAD `1538c69088a33cee2a6cdd0795e52fa6eee1fe40`. Host: Total Recall at the header commit. Both have existing uncommitted work; results describe those worktrees, not clean commits. Whole-file review covered owner CLI, inventory, manifest, package, README, design, card, panel and both tests. Targeted host review covered plugin metadata/run routes, daemon scheduling, task envelopes, cron and package maintenance. External platform execution and OS service health are not certified by this audit; absent adapters are explicit coverage requirements, not presumed integrations.

## 2. Inventory
Owner authored runtime: `cli.mjs` (10 lines), `inventory.mjs` (59), `ui/card.js` (445), `ui/automations.js` (81). Tests: `inventory.spec.mjs` (40), `ui/automations.spec.mjs` (28). Design is 18 lines. Tracked files also include manifest, package/lock, license, README and generated agent surfaces. `git ls-files` shows no tracked secret store, database, node_modules or private vault. npm `files` ships runtime, README, license and UI; tests are not explicitly shipped. The README’s claim that vendoring includes tests must be verified for the actual git-versus-package route. Existing `USER_AUTOMATIONS_CARD` documents are untracked and contain unfinished obligations; their old audit’s completion claim lacks baseline evidence. Core hosts generic contracts; domain code belongs to the plugin owner.

## 3. Runtime surface
The original CLI accepted only inventory reads. The current command is `automations list`. Original `--help` threw. Inventory requires `TR_PACKAGE_ROOT`; inventory reads `TR_SERVER_PORT` or `PORT` for peer fallback ports and uses cwd for installed plugin resolution. `inventory.mjs` imports host plugin-store, mesh, mesh-auth, plugin-peers and throttled-fetch. It reads local plugin task declarations and authenticated `/api/mesh/plugins/installed` peer metadata with a five-second request bound. Offline, unsupported, unconfigured, error and unreachable states exist. The original CLI provided no automation mutation operations.

Verified host source families:
| Family | Existing owner/source | Current plugin coverage |
|---|---|---|
| Plugin cron tasks and placement | `src/core/plugin-tasks.mjs` | Declarations and handled slot only |
| Durable queue work, cancellation and outcomes | `src/core/task-envelope.mjs`, task CLI, scheduler | Absent |
| Research queue work | `src/core/research-queue.mjs`, research CLI | Absent |
| Boot, interval and task-count daemon maintenance | `src/core/daemon-loop.mjs`, automatic-brain-updates, cli-maintenance | Absent |
| Vault/source/session/Obsidian change automation | daemon-loop, crons, watcher owners | Absent |
| Composed commands/group workflows | Separate Composable CLI and group owners | Absent; reusable definitions are not automatically enabled jobs |
| SSSS workflow/standalone trigger declarations | SSSS `docs/ssss-spec.md:489,537` | Absent; schema support does not prove a runner |
| OS and external agent-platform automations | Owner-specific adapters required | Explicitly excluded by current panel/README |

“All automations” requires extensible owner adapters and per-source coverage, including disabled, unsupported and failed discovery. No single empty source establishes an empty node. OS/provider discovery and control capabilities must be verified before enabling an adapter; sources with no available contract remain visible as unsupported. Do not create a competing scheduler.

## 4. Data and state
The plugin currently persists no product state. It composes plugin metadata and mesh results. Plugin scheduler handled slots originate in plugin records; execution outcomes are separate `plugin.task_run` events (`plugin-tasks.mjs`). Queue envelopes live in the selected brain’s scheduler queue, with their own owner. Project brains remain separate. Display inventory should retain source, node, stable identity, trigger, enabled state, placement and observed outcome independently. Commands, intents and hostnames can be private; do not expose secret values, environment contents or arbitrary queued payloads in summaries. Any future plugin-owned configuration/history requires validated SSSS operations/events, not raw files.

## 5. Integrations
Only host module contracts, browser fetch and authenticated mesh peer metadata are implemented. `getMeshSyncAuthorization` supplies shared auth; inventory suppresses its exception to not-configured. The plugin has no direct third-party scheduler or credential store. Official Node child-process docs confirm argument-array execution without shell by default and explicit timeout behavior; official Vitest include/exclude docs confirm configurable test discovery. Reviewed 2026-10-30: https://nodejs.org/api/child_process.html and https://main.vitest.dev/config/include and https://main.vitest.dev/config/exclude . These guide adapter safety and baseline repair, not proof of provider integration.

## 6. Security and privacy
Host `/api/plugins/:id/run` requires authentication and `config:write` (`src/server/routes/plugins.mjs:312`); read-only inventory currently inherits that generic write gate. Preserve authorization; review read-effect parity without weakening mutation access. Peer requests use host-generated mesh URLs and auth rather than arbitrary user URLs. Current panel uses textContent for untrusted names/intents. Card output uses textContent, but silently converts failed fetch into claimed execution. New adapters must constrain node/source identities, bound output/time, omit secrets and enforce source owner scopes on every control. No audit claim is made that all repository history or all credentials were scanned; no credential values were requested.

## 7. Standing-rule conflicts
Card fixed schedules, initial CRON ACTIVE and fake standalone success violate real-data requirements. Narrow inventory violates requested all-automation scope. Clockwork design, Chronos card and Scheduled Tasks manifest disagree. Missing preflight skill blocks owner work. Product domain code must stay in the standalone plugin. Source and mutation parity, mesh coverage, bespoke UI, reduced motion and SSSS state rules govern implementation.

## 8. Quality baseline
Mac mini baseline before scoped source edits: owner `npm test` exited 1; two owner files passed all three assertions, four injected skill-eval files failed Vitest collection. The embedded node:test output additionally reports a failing local-hook assertion; this is retained as a separate dependency-skill evaluation defect, not dismissed by narrowing plugin discovery. Durable evidence: [baseline](../../archived/ALL_AUTOMATIONS_EVIDENCE/baseline.log). Existing Composable CLI dirty-worktree baseline passed 29 tests after restoring declared dependencies with `npm install --ignore-scripts --no-save --package-lock=false`; [log](evidence/composable-baseline.log). No lock write was requested. Plugin has no declared lint/type gate. Coverage gaps include card lifecycle, CLI help/error, malformed peer/auth/error responses, stale refresh races and all additional sources. Live visual acceptance remains implementation work. No source implementation changes occurred during this audit.

## 9. Debt and dead code
Tests hardcode a sibling Total Recall root. Card duplicates host fallback behavior, fake schedule chips and misleading online text. `connectedCallback` unconditionally attaches shadow root, so reconnection may fail. Copy action claims success without awaiting clipboard write. Existing card tracker’s unfinished work: complete token specification/binding; multi-screen navigation; 44px controls; reduced motion/high contrast; transition tests; full tests/validators; live inspection at 360/768/1280 widths; eradication of simulated state. Carry all into this tracker before adding a successor pointer and moving the superseded folder to archived; do not mark those tasks complete by consolidation.

## 10. Deploy and operations
Installed plugin resolves to its owner checkout; editing it may affect local runtime. npm package ships selected runtime files; install/vendor use generic plugin manager. This documentation task authorizes no push, release or service deployment. Implementation requires preservation of dirty work, package validation, install/update inventory refresh, and rollback to a recorded owner snapshot without overwriting private brain state. Do not copy dev node_modules into shared installs. Peer version mismatch must produce unsupported/partial coverage rather than a successful empty inventory. Mesh reachability of CLI is distinct from an available peer HTTP service.

## 11. Content and product fit
Use Automations as functional identity, with one chosen bespoke brand expressed consistently in manifest, design, card, panel and README. Present real automation sources, trigger types, node coverage and outcomes. Retain Composable CLI as a separate definition/execution owner. A manual composed command becomes an automation only through an explicit trigger/workflow binding; inventory may label reusable definitions separately. Default UI must distinguish not checked, partial, unavailable, disabled, scheduled, running and observed failure.

## 12. Findings register
| ID | Severity | Finding | Evidence | Impact | Recommendation | Disposition |
|---|---|---|---|---|---|---|
| A-001 | P1-high | Plugin-only inventory excludes other automation families | inventory.mjs; source matrix §3 | Requested coverage absent | Owner adapter coverage matrix and unified inventory | fix in this project |
| A-002 | P1-high | Card fabricates health, schedules and fallback success | ui/card.js | Operational deception | Real state and fail-explicit rendering | fix in this project |
| A-003 | P1-high | CLI help fails | cli.mjs:4; help exit 1 | Discovery broken | Full CLI contracts and error tests | fix in this project |
| A-004 | P1-high | Baseline fails and injected skill eval contains hook failure | [Archived baseline](../../archived/ALL_AUTOMATIONS_EVIDENCE/baseline.log) | Verification unreliable | Correct discovery and diagnose hook eval in its owner | fix in this project |
| A-005 | P1-high | Plugin owner missing required SSSS skill | preflight missing-skill result | Blocks implementation readiness | SSSS propagation project dependency | fix in this project |
| A-006 | P2-medium | Inconsistent brand and unfinished card/accessibility work | DESIGN.md, manifest, card, legacy tracker | Product inconsistency | Consolidated bespoke design and verified responsive UI | fix in this project |
| A-007 | P2-medium | Reconnect and clipboard lifecycle unsafe | card connectedCallback/copyOutput | UI failures and false feedback | Lifecycle-safe binding and observed clipboard outcome | fix in this project |
| A-008 | P1-high | Metadata cannot prove scheduler execution/outcome | plugin-tasks.mjs; inventory mapping | Incorrect health inference | Source-specific evidence and explicit coverage/status | fix in this project |
| A-009 | P2-medium | Inventory UI requires generic config:write route | plugins.mjs:312 | Read users lack parity | Verify safe read-effect host contract | fix in this project |
| A-010 | P2-medium | Existing active tracker overlaps and audit overclaims completeness | USER_AUTOMATIONS_CARD docs | Work loss or duplicate tracking | Transfer all tasks/evidence then archive as superseded | fix in this project |

| A-011 | P1-high | Google dashboard login rejects localhost callback with redirect_uri_mismatch | Actual Google sign-in at localhost:3000/plugins, 2026-10-29 local | Blocks authenticated live visual acceptance | Diagnose auth-owned configured callback and repair verified source/config defect | fix in this project |

| A-012 | P1-high | Card-only validator silently runs no checks | record.mjs manifest loaded only for --manifest; UI agent reproduced0/0/0 | False acceptance evidence | Load prerequisite manifest for selected checks, fail invalid/missing manifest and test actual scoped checks | fix in this project |

## 13. Impact on the requested change
A-001/A-008 define source coverage and prevent a rename-only solution. A-002/A-003/A-004/A-005 are first implementation blockers. A-006/A-007/A-009 shape interface and auth acceptance. A-010 requires reconciliation without erasing history. No finding is deferred. “Complete” here means investigation/planning baseline complete; product readiness remains unverified until all tracker acceptance passes.

## 14. Decisions
Greg resolved separate plugin identities and all-automations scope. No owner answer is required for documentation. Default: source adapters delegate to existing execution owners; unavailable capabilities remain visible, never simulated. RENAME-01 sets the plugin namespace to `automations`. The source matrix is the minimum required coverage, not a claim that external providers are integrated. Future adapters require official provider docs and authenticated runtime verification before implementation.

## Audit completion
All fourteen sections reviewed; baseline failures and limits recorded, every finding assigned to this project or its named dependency. Completed before creating the PRD. Evidence contains no claimed production readiness.

## Verification finding A-013 — PluginsPage stale test contracts
The full core suite and focused `npm test -- frontend/src/pages/PluginsPage.spec.tsx` reproduce three failures out of six tests. Evidence `/tmp/automation-ui-plugins-page-baseline.log`: tests expect removed “Settings & usage”/“Commands”/“Try” controls and the old “Bundled” tab. Current source renders owner card code directly, offers context-menu “Run CLI” and drawer “Run CLI”/“Run”, and calls its collection “Plugin Catalog”. This is test contract drift against current useful generic plugin access, not justification for restoring inferior wrappers. Severity P1-high, disposition fix in this project: exercise actual accessible context-menu/drawer/catalog journeys, verify no mutation on discovery, and assert correct source install/filter behavior. Preserve the pre-existing dirty PluginsPage.tsx source.

## CLI and adapter reassessment (2026-11-05)

PW-27 audit. The owner has four JSON operations and a real inventory panel with a legacy card registration. Discovery includes record, node and coverage fields, plus optional outcomes and source-owned actions. The browser's standalone HTTP fallback can bypass the authenticated native bridge. The current packaged design uses legacy flat tokens. The existing source tests include guarded pending cancellation. [Apple launchd lifecycle](https://developer.apple.com/library/archive/documentation/MacOSX/Conceptual/BPSystemStartup/Chapters/Lifecycle.html) · [Native iframe sandbox](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/iframe)

PW-27 preview follow-up, 2026-11-08. The native Home's Copy inventory action calls `navigator.clipboard.writeText`. The authenticated panel iframe explicitly denies `clipboard-write`, so the action fails in Chromium. The owner DOM test replaced the clipboard with a stub and missed that boundary. A focused, read-only textarea supports selection and manual copy. [Clipboard permissions](https://developer.mozilla.org/en-US/docs/Web/API/Clipboard_API) · [Textarea selection](https://developer.mozilla.org/en-US/docs/Web/API/HTMLTextAreaElement)

PW-27 reuse audit. The recorder finds missing reuse metadata and an unsupported Auth brick declaration. The fleet collector imports the installed Mesh node inventory. The portable capability imports no Auth brick and the project brick inventory is empty. Host session verification is already declared in the manifest's Auth contract.

An isolated Mac mini source snapshot at `1538c69` plus existing working-tree changes matched CLI and manifest SHA-256 prefixes `012adecd` and `7b0e9db7`. After correcting the audit runner's assumption that this repo uses a `test/` directory, `npm test -- --no-cache` passed 33 tests in four suites. Fixtures prove help, selectors, partial/legacy/malformed peers, cancellation delegation, and UI states. Actual authenticated inventory, scheduled dispatch, cancellation and packaging remain open. The [systemd timer contract](https://www.freedesktop.org/software/systemd/man/latest/systemd.timer.html) was reviewed on 2026-11-05 for the OS collector.

- **A-014 (P1):** `adapters.mjs:181–195` treats both pending and in-progress tasks as cancellable and turns the owner result into a generic success. The current public scope is pending local durable tasks. Confirm whether the owner can prevent a claim or interrupt a running job and report only the transition actually proven. Verify stale selection, denied remote controls and racing claims.
- **A-015 (P1):** `cli.mjs:49–66` requires Total Recall's package root and delegates to runtime adapters, whereas `capability/index.mjs` accepts injected adapters. Keep standalone acceptance scoped to the capability, prove the shipped brick from a clean app, and verify host operations separately. `adapters.mjs:171` expressly lacks an authenticated agent-platform adapter.
- **A-016 (P1):** Launch Plan R11.4 calls for a refreshed catalog. The Metaharness manifest contains its daily schedule; inventory has no evidence that the daemon fired it or the output refreshed. Require a source-owned run receipt and freshness check with skipped/error states. Reuse the existing daemon and dispatch owners, consistent with R15.7 and R18.

`record.mjs . --manifest --scaffold --json` had 13 passes, 0 failures and 0 warnings, including the capability import. Offline pack dry run listed 13 files including the declared capability and host CLI. The `ui/` include also ships a UI spec. Verify the intended runtime payload separately from source fixtures and vendoring.

## Finding A-015 — plugin task scheduler lives in core and is broken (2026-11-09)

Greg, 2026-11-09: automations, including scheduled plugin tasks, live in this plugin, never in Total Recall core (memory: invariant saved 2026-11-09).

Verified on the Mac mini from the daemon's own records:

- **A-015a (P0):** core `src/core/plugin-tasks.mjs` passes a manifest task command such as `cleanup --auto --json` to `runPluginCommand` as one `subcommand` string, so the plugin receives a single argv entry and exits with "Unknown subcommand". Every multi-word task fails. Evidence: system-monitor `cleanup --auto --json` slot 2026-11-08T03:30, exit 1 in 52 ms; mesh `server update --if-provisioned` failing nightly.
- **A-015b (P1):** tasks pass `timeoutMs: task.timeout_ms || 60000`, overriding the subcommand's declared `timeout_ms` (system-monitor cleanup declares 600000).
- **A-015c (P1):** the daemon scheduler uses its working directory as the project. The LaunchAgent runs from the `total-recall` source checkout, so per-node run records (`task_runs`) and `plugin.task_run` events land in that checkout's brain, while this plugin's inventory reads the global brain record. Result: `last_run` shows 2026-10-24 for tasks that run every 15 minutes.
- **A-015d (P1):** failures log only `failed (exit N)`. The output tail exists only in the event, which sits in the wrong vault.
- Consequence: the Mac mini disk filled again on 2026-11-09 and Time Machine failed, because the daily disk cleanup never ran.

Required outcome: this plugin owns scheduling and running of manifest tasks (argv split, declared timeouts, records in the global brain where the inventory reads them, failure output in the log and the operator alert), and core keeps no scheduler. The core daemon handover must be zero downtime.

## RENAME-01 and DREAM-SCHED-01 — checkout audit, 2026-11-09

Greg: "the cloud daemon is supposed to run all tasks on all machines mesh wide and be housed in the AUTOMATIONS plugin not core". The name is AUTOMATIONS.

- **RENAME-01 (P1):** The manifest, CLI, package, peer route and UI use the old namespace. Rename these surfaces to `automations`. Retain the gate and point it at `total-recall automations list --json`. Preserve Action Log history and archived evidence. Do not change core, the GitHub repository name or the folder name.
- **DREAM-SCHED-01 (P1):** The manifest has no dream task. Add one per-node task at `40 3 * * *`. Its command is `dream --all-brains`. The plugin handler must use `spawnSync` without a shell to call core. Report the child exit status and per-brain results. Fail clearly if core does not support the flag. Decay is a dream phase and has no separate task.

The existing scheduler and inventory adapters provide task dispatch and node outcomes. Retain those contracts. Verify newest outcome selection across brains. A declared schedule does not prove cloud dispatch. This checkout task does not deploy the plugin or certify fleet execution.

Reviewed the official [Node child-process contract](https://nodejs.org/api/child_process.html#child_processspawnsynccommand-args-options). It defines argument arrays, `shell: false`, timeout errors and nullable exit status. Shared startup reports a running daemon and available SSSS. It cannot verify the server process. Repository audit reports a clean tree. This scoped audit is complete.

## TASK-COVERAGE-01 — Plugin tasks run on every node (2026-11-09)

F15: cloud task records stop on 2026-10-23 and MacBook records on 2026-10-30 for several schedules (creative-search, dsh, system-monitor); the Hermes health task was never placed on any node; system-monitor cleanup is not declared on the cloud. A handled slot is recorded without an outcome in some cases. Peer HTTP inventory returns 401 while mesh CLI reads work.
## TASK-COVERAGE-01 — checkout audit, 2026-11-09
The supplied task context names this item. The checkout has no matching section in its five plan files. This section restores the scoped specification before source changes.
- `scheduledTasks` omits `task_nodes`. Selected-node tasks appear declared even when no node is selected. Read the canonical plugin record through plugin-store. Keep unknown placement explicit when peer metadata omits it.
- Inventory reads handled slots and outcome events separately. It does not report whether an event proves the latest handled slot. Retain both facts and report an unknown outcome for an unmatched slot.
- The plugin sends a mesh-sync bearer to `/api/plugins/automations/run`. Core protects that route with auth's `requireAuth`, which accepts PATs or dashboard sessions. Mesh protects `/api/mesh/plugins/installed` with `requireMeshSyncAuth`. These credentials have different contracts. No mesh-authenticated run route exists. Use mesh's existing `execMeshCommand` for a fixed local inventory read. Use mesh metadata as an explicit partial fallback. Never send the mesh token to the PAT route.
- Read-only mesh checks at 20:43 UTC: cloud core v3.43.3 reports daemon PID 2194546 running. Its service unit is absent. MacBook core v3.44.0 reports `not-started`. Both reject the new namespace and accept the prior installed inventory command. Cloud has ten task declarations; MacBook has twelve. MacBook's newest observed task outcome is October 30. Cloud has a November 9 mesh-update failure, October 23 health/sample outcomes, and no OpenWiki outcome. These facts do not prove current scheduler coverage.
- Cloud also reports a file-watcher limit error. Remote startup, upgrades, task placement and execution are outside this checkout job. Do not change remote state.
Retain the scheduler and its placement rule. Replace the peer credential mismatch in this plugin. Keep core and auth unchanged. Review used mesh transport and auth contracts in installed source. Review the official [Node fetch documentation](https://nodejs.org/api/globals.html#fetch) for HTTP error handling. Specs must use fixtures only.

## A-017 Scheduled failure receipt readback

The Nov 9 noon OpenWiki task exited 1 on the Mac mini. The wiki checkpoint remained in planning, and the daemon warning kept only three unrelated skipped rows. `scheduler.mjs` stores a bounded `output_tail`, timeout and duration in the existing `plugin.task_run` event. `adapters.mjs` reads that event and retains only the time, state and exit code. The installed `show --local` confirmed the missing detail. Owner baseline `5ea5397` passed 51 tests in five files. [Node.js child process output and close behavior](https://nodejs.org/api/child_process.html)

## DOCS-QS-01 — Local quick-start evidence (2026-11-21)

The owner README is the explanation entry point. Its generated or previously modified pages are outside this documentation pass. The installed `total-recall automations --help` command succeeded. Focused baseline using `node node_modules/vitest/vitest.mjs run cli.spec.mjs`. Thirty-three CLI tests passed with injected inventory and subprocess fixtures (exit 0).

The owner CLI fixture injects inventory sources and subprocess results. It does not inspect a live task queue or mesh.

Disposition: preserve the observed boundary and publish it alongside the runnable quick start. See [Quick start and screenshot](../../../QUICKSTART.md#local-verification) and [captured output](../../../evidence/quickstart-cli.png).

## 2026-11-30 scheduled failure audit

Audit status: Complete for failure delivery. The scheduler calls Operator Alerts on the first failure and records only the result and handled slot. The alarm ID changes by date and has no recovery state. The Mini's disk cleanup recovered on a later scheduled run. Git was current at the follow-up check on the Mini while the cloud remained behind. OpenWiki had 33 deferrals, Dream timed out, and the Suno refresh retained its last successful index after an upstream HTTP 500. The installed alert plugin has no responder command. The owner's development responder runs after delivery and would add agent traffic to an existing usage incident.

The Dream dry run enumerated 74 local brains. The inner wrapper permits 30 minutes, but the plugin runner terminates the outer scheduled command at 10 minutes. The prior job had no durable per-brain progress.

## Fleet readback and agent activity audit

Audit status: Complete for the observed command path. A full fleet read exceeded its 25-second deadline. Eight concurrent filtered reads also timed out. A single full retry returned six sources on every reachable node, operating-system coverage complete on both Macs and partial on cloud, and agent-platforms unsupported everywhere. `cli.mjs` applies `--source` after local collection and the full peer request. Each macOS operating-system collection runs `plutil` for all discovered LaunchAgents and LaunchDaemons. MetaHarness exposes live and terminal managed process records through its declared `process-manager` module. Its CLI confirmed four local terminal records. Existing process records can include task text, output, and absolute paths, which the fleet projection must exclude.

The 1.4.2 rollout returned a partial Linux operating-system read on cloud. The SSH environment defines neither `DBUS_SESSION_BUS_ADDRESS` nor `XDG_RUNTIME_DIR`, so `systemctl --user` fails even though the current user has a manager. An authenticated mesh probe with `systemctl --user --machine=@.host` read two actual installed user timers and one loaded user timer. [systemctl documentation](https://www.freedesktop.org/software/systemd/man/latest/systemctl.html#-M%2C%20--machine=)

A follow-up against 1.4.3 found 59 cloud operating-system records in a focused read and only 23 in the full read, both labelled `ok`. A live adapter probe reproduced the loss only when the plugin-task collector ran alongside the operating-system collector. Other collectors retained the 36 system timers. The observed plugin-task pairing took 6.89 seconds against the operating-system command's 4-second child deadline. Node 22.12.0's `execFile` timer destroys unread output streams before it signals the child, and its exit handler accepts exit zero without consulting that timeout flag. The paired run returned empty system stdout even with the absolute binary, explicit system scope and a fixed environment. [Node child process source](https://github.com/nodejs/node/blob/v22.12.0/lib/child_process.js#L352-L428)

### Scheduled Dream completion

The saved Mini Dream cycle had two successes, eighteen brain timeouts and one ENOSPC compile failure with 75 eligible brains. Logs show each worker rereads machine-wide transcripts and reaches surface compile before timing out. The twelve overnight opportunities were insufficient to finish the backlog.

## December 4 Mesh Home activity

At 07:19:52 UTC the Mini inventory marked Cloud offline while Mesh showed the node online. The authenticated direct Cloud and MacBook daemon reads succeeded. Mini inventory produced separate OS, canonical and legacy vault-only Mini identities. Local agent-platforms returned only two Process Manager rows, while the lifecycle view had current orchestrations and retry workers. The authenticated full list returned 5,021 Mini records in 30.218 seconds. The VibeBrain owner call has a 10-second budget.

## Link Agent Wallet integration — 2026-12-12

The planned Stripe Link wallet is an external-purchase capability, not an existing automation command. Native Link CLI was installed on Mac mini and device enrollment initiated; authorization was not verified at the time of documentation. No purchase schedule has been approved. Metaharness and Automations remain paused per operator direction.

## December 12 — Payments owner implementation and verified Link approval boundary

Architecture decision approved by operator: the new dedicated Payments plugin (tr-plugin-payments / PAYMENTS_PLUGIN) owns provider-independent purchase requests, policy, approval orchestration and operational settlement state. Stripe remains provider-specific Link execution owner, Auth retains grants, Accounting retains evidence/books, AI Models requests replenishment, Automations schedules only explicitly approved policy. This supersedes earlier Stripe-owned orchestration language. Link native authorization is verified on Mac mini. Payments request/quote and provider approval foundation implemented; no merchant checkout execution, live charge, accounting posting or automatic recharge completed.
