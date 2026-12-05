# AUTOMATION_HARNESS_ORCHESTRATION — Phase 1 analysis (read-only)

Date: 2026-12-05. Checkout HEAD `0125992` (plugin `automations` 1.4.9). No source or project file was changed. This file is the only artifact and is not to be committed.
Evidence run: preflight acknowledged; `npx vitest run` in this checkout: 9 files, 140 tests, all pass. The tracker's "33/33" figure (2026-11-05) is stale.

## 1. Summary

The project's premise has been overtaken in three ways:

1. **Cron binding, daemon due-slot and run receipts already exist**, shipped under COMPOSED_COMMAND_AUTOMATIONS (`bindings.mjs`, `scheduler.mjs`, `cli.mjs` `schedule|run|unschedule`). They persist as local digest-approved JSON files, not SSSS operations.
2. **The PRD's dispatch design violates the standing rules.** FR-2 and the Architecture call `total-recall meta-harness dispatch` with "an eligible configured harness". Installed `dispatch` takes `--model` and an `{agent, …}` stdin body, so it pins harness and model. Automations must submit through `total-recall meta-harness orchestrate "<brief>" --execute --json` and let Metaharness choose.
3. **No Metaharness handoff code exists in this repo.** The only references are the read-only `agent-platforms` process inventory (`adapters.mjs:43-69`) and the `reuse.commands` entry in `plugin.json`. `dispatch`, `orchestrate` and `harness` appear nowhere in the source, specs, `plugin.json` or the skill.

Task count: 11 in the tracker (1.1, 1.2, 1.3, 2.1, 2.2, 2.3, 2.4, 2.5, 3.1, 3.2, 3.3). 2.4 is the only checked box. The other 10 are open.

## 2. Open tasks and proposed dispositions

| ID | Task | Proposed disposition | Evidence and reasoning |
|---|---|---|---|
| 1.1 | Validated SSSS trigger binding, identity, scope | **Merged** into COMPOSED_COMMAND_AUTOMATIONS for the cron kind. **Obsolete as worded**: the SSSS persistence and "event-based" kinds. | `bindings.mjs:10-40` validates version, id (`binding-<sha256(cwd,name)>`), name regex, absolute cwd, digest, args and cron. `:97-124` writes atomically (mode 0600, `wx` stage, rename). `:80-95` checks the registered command's scope, risk and `code_sha256`. Storage is `~/.total-recall/automations/commands/*.json`, not SSSS. Event triggers have no code anywhere (`parseCron` only). Open decision: does Greg require SSSS persistence? Without a requirement, record the local file design as the intended one. |
| 1.2 | Connect trigger kinds to the existing daemon due-slot operations | **Verified done** for cron. | `scheduler.mjs:168-171` appends `asTasks(readBindings())` for plugin `automations`. `:183-194` handles `not_before` and first sighting. `:193` calls `latestDueSlot`, with catch-up capped at 24 h (`:32`). `bindings.spec.mjs:36-51` and `scheduler.spec.mjs:122-132` cover this. `plugin.json` `runtime.daemon: ["scheduler"]`. Interval and event kinds are not implemented, so they are not "done". |
| 1.3 | Idempotency, repeated slots, interrupted claims, denied writes | **Partly verified. Keep open, narrowed** to idempotency and interrupted claims. | Verified: repeated slot runs once (`scheduler.spec.mjs:122-132`). Denied writes: changed digest, non-read/write risk, `--yes` args and malformed cron are refused (`bindings.spec.mjs:60,93-110`). The disabled plugin is idle (`scheduler.spec.mjs:241`). **Gap:** `runs[task.command] = slot` is set after the child returns (`scheduler.mjs:213`) and persisted only at plugin-loop end (`:259-262`). A daemon crash mid-run therefore replays the slot (at-least-once). No claim record or stable idempotency key reaches the child. This is acceptable for composed commands but costly for orchestrated agent jobs. No test covers an interrupted claim. |
| 2.1 | Connect owner dispatch with scoped context and receipts | **Open; rewrite.** The "dispatch" wording is obsolete. | Replace with: a registered Composable CLI command (read/write risk, digest-approved) whose body runs `total-recall meta-harness orchestrate "<brief>" --execute --json`, bound through the existing `automations schedule`. Metaharness's orchestrator owns harness and model choice, preflight, bootstrap, retries and landing. The binding carries the brief and constraints, never a harness or model. Needs a repository-owner decision on `--priority` (see §5). No code change is needed in `scheduler.mjs`. A thin helper or documented command pattern may be needed in `bindings.mjs` or the skill. |
| 2.2 | Prove dispatch failure, timeout and permission semantics | **Open, split.** | Verified for composed commands: exit-code, signal, ETIMEDOUT and ENOENT mapping (`bindings.spec.mjs:63-91`). Timeout recorded as exit 124 and never retried (`scheduler.spec.mjs:194-203`). One safe replay only for `error.retryable:true` (`:161-168`). Escalation per incident goes through `operator-alerts` (`scheduler.mjs:128-144`). Not covered: orchestrator-side preflight failure, unavailable Metaharness, usage-capacity hold (`usage-queue` / `included-enforce`) and budget limits (NFR-3). Those depend on the `orchestrate` contract. Also, a **fixed 110 s command timeout** (`bindings.mjs:12`, run subcommand `timeout_ms: 125000`) is too short for a long orchestration. The binding should return after job submission with a job id, not wait for completion. |
| 2.3 | One actual scheduled dispatch and fresh output | **Open; blocked** on 2.1, 2.2 and an operator gate. | Needs an authorized test binding and a real daemon slot on the owning node. See §5 on which node's daemon. |
| 2.4 | (checked) Daily catalog refresh declared in the Metaharness manifest | **Cannot verify from this checkout. Treat as unverified, not done.** | This `plugin.json` `tasks` holds only the Dream task (`plugin.json:129-135`). The claimed `0 3 * * *` task would live in `tr-plugin-meta-harness/plugin.json`, which is out of scope here. The 2026-11-05 log line also cites `scheduledTasks()` in `inventory.mjs`, but it is in `adapters.mjs:75`. Its "33/33" count is stale. Verify read-only with `total-recall automations list --source plugin-tasks --local`. |
| 2.5 | Daemon run receipt and catalog freshness (A-016) | **Merged** into ALL_AUTOMATIONS A-016 (duplicate), still open. | ALL_AUTOMATIONS tracker line 35 owns the same proof. The receipt reader exists (`adapters.mjs:218-229`, `plugin.task_run` events). The catalog task and its output belong to tr-plugin-meta-harness. Keep one tracker item and cross-link. |
| 3.1 | Installed trigger commands, declared effects, outcome JSON | **Verified done** for composed bindings. **Agent-trigger commands: obsolete**, since 2.1 adds none. | `plugin.json:77-111` declares `schedule`, `run` (125000 ms), `unschedule`, all `effect: write`, `output: json`. `cli.mjs:47-57` and `:158-163` parse and emit JSON and set the exit code on failure. `bindings.spec.mjs` and `cli.spec.mjs` cover them. COMPOSED_COMMAND_AUTOMATIONS records live runs (2026-12-01). Residual: `SKILL.md` frontmatter says 1.4.8 while the manifest says 1.4.9. |
| 3.2 | Use verified CLI ops and source receipts in the card | **Open, probably reduced.** | The card has no binding or schedule control: `ui/` has no reference to `binding`. Inventory already exposes `binding_id`, `composed_command`, `automation_id` and `last_run` (`adapters.mjs:89,291`). Scope: show bound-command and orchestrated-job receipts. Add run/unschedule controls only if the source proves support and authorization (PRD FR-4). Overlaps the ALL_AUTOMATIONS Phase 3 card work. Move there, not here. |
| 3.3 | Owner tests, packaged CLI acceptance, actual scheduled receipt | **Open.** | Owner tests pass now (140). Packaged-CLI acceptance of the composed path is recorded in COMPOSED_COMMAND_AUTOMATIONS (2026-12-01). The agent-dispatch part depends on 2.3. Full Phase 4 verification is shared with ALL_AUTOMATIONS. |

Proposed resulting set (to be confirmed by the owner): close 1.2 and 3.1. Fold 1.1 and 2.5 into the sibling trackers. Narrow 1.3 to idempotency. Rewrite 2.1/2.2/2.3 around orchestrator submission. Keep 3.2 and 3.3 as dependent card and verification tasks.

## 3. Completion claims checked against code

- 2.4 `[x]` is unverifiable here (see table). The tracker and audit cite it ("The Metaharness manifest contains its daily schedule") without a receipt. The Action Log itself says "Declaration exists. Actual execution/freshness… remain unverified."
- Audit §2.2 says "Its current CLI has no general trigger binding or harness dispatch action". That is now **half stale**: cron bindings shipped (`schedule/run/unschedule`). Harness dispatch is still absent.
- Audit §2.1 lists 8 sources. `SOURCES` in `adapters.mjs:14` matches. `agent-platforms` is only partial (managed Metaharness processes).
- Dev plan and tracker use "Status: Phased Plan Approved / Ready for Execution" while all tasks are unchecked. They are consistent, though the plan predates the bindings work.
- Audit and PRD cite "linked 33-test owner baseline". The current suite has 140 tests.
- The tracker's Kanban header is "Ready for Execution" but the folder is `in-progress/`. Update the state when real work starts.

## 4. Overlap and ordering against sibling projects

- **COMPOSED_COMMAND_AUTOMATIONS** (Complete, tracker 2026-12-01) is the delivered implementation of 1.1/1.2/3.1 for cron. It must be treated as the base layer. Any agent trigger should sit on that layer instead of adding a second binding store.
- **ALL_AUTOMATIONS** (in progress) owns: A-016 (= 2.5), inventory/card Phase 3 (= 3.2), and Phase 4 verification (= 3.3). It also owns the TASK-COVERAGE-01 fleet follow-up (remote runners, per-node outcome). 2.3 depends on that fleet follow-up for the cloud and MacBook daemons.
- Suggested order: (a) decide the open questions in §5; (b) rewrite PRD FR-2, the Architecture dispatch contract and the plan to orchestrator submission; (c) 1.3 idempotency design; (d) 2.1 binding pattern and its owner tests; (e) 2.2 failure semantics against the real `orchestrate` contract; (f) 2.3 live scheduled receipt; (g) 2.5 and 3.2/3.3 via ALL_AUTOMATIONS.
- Documentation first: the five-file rule requires the AUDIT, PRD, Architecture, Plan and Tracker updates before any code. That rule also requires the audit to reflect that cron bindings exist.

## 5. Standing rules that govern this work

1. **Orchestrator-only submission.** Chat and automations submit every coding/maintenance job with `total-recall meta-harness orchestrate "<task>" --execute --json`, in one brief that names owner repos, dependencies, constraints and acceptance checks. Follow-ups go to the same job. The orchestrator owns dispatch, retries, review and landing. Automations must not call `dispatch`, `route`, `resume` or `coordinate`, or assign workers (chat-coordinator-steers-metaharness-until-done, invariants-94f2703c).
2. **Metaharness chooses harness and model.** Neither the binding, the brief nor the code may carry harness/model values (metaharness-chooses-harness-and-model). PRD FR-2's "eligible configured harness selected through the dispatch owner" and Architecture §2 "unavailable or unauthorized harness" outcomes must be reworded as orchestrator-reported outcomes. Plugin behavior comes from configuration, not hardcoded selection (lesson-rule-13b84b37e58ebde5).
3. **No pinned harnesses or models.** The inventory records `harness` only as an observed field of existing processes (`adapters.mjs:59`). Do not add selection logic. Application-runtime model calls are a separate path (ai-models profiles) and out of scope.
4. **Metaharness's own work is direct.** Changes to the Metaharness repos (meta-harness, tr-plugin-meta-harness), including the catalog schedule, are done directly in-session, never submitted through Metaharness (metaharness-work-direct-only). This overrides the orchestrator-only rule for that work.
5. **Priority.** `--priority mission` is mandated for Chat jobs for Greg. Alert-response jobs use `critical`. A scheduled automation job fits neither automatically, so its priority needs an owner decision (default recommendation: leave normal unless an alert).
6. **Scheduling location.** Recurring work runs only as Total Recall Automations or plugin tasks on the node daemons, never cron, launchd or harness schedulers (invariants-e98454c5, total-recall-automations-only-no-codex). Run `total-recall mesh nodes` before choosing a node. A manifest cron is not proof of execution, so verify the receipt on the owning node.
7. **Project process.** Five documents in order, an append-only Action Log with timestamp, actor, outcome and evidence, no completion without verification, no side copies left behind, push/release in the same pass for finished changes, repo gates on the Mac mini, and no raw `grep`/`rg` (use the owning CLI).
8. **Fix at the source, don't work around.** Missing capability goes into the owning plugin CLI. A discovered Metaharness defect is fixed in tr-plugin-meta-harness.
9. **Paid APIs and auth.** No API-key paths (only-deepseek-flash-is-a-paid-api). Keys go through the Auth plugin. The binding must carry no credentials. `redactCredentialDiagnostics` already covers stderr tails.

## 6. Holds, approval gates, blocked items, cross-repo dependencies

**Holds and approval gates**
- H1. **Publication/release gate** (ALL_AUTOMATIONS tracker line 63): no release is authorized by the plan. Pushing and releasing is a separate operator step, even though the global rule says to release finished work in the same pass.
- H2. **Write authorization for any live binding** (2.3): a real scheduled orchestration spends subscription capacity. It needs an operator-approved test brief, target workspace and priority, and a usage check (`included-status`). It must respect the capacity hold (`usage-queue`).
- H3. **Operator decisions pending:** SSSS vs local-file binding persistence (1.1). Whether interval/event triggers are in scope. Priority for scheduled jobs. Which node's daemon runs the scheduled dispatch (rule says the cloud node's daemon, yet the 2026-11-30 receipts show the Mac mini daemon firing composed bindings).
- H4. **Remote writes** to the MacBook and cloud were not authorized in earlier jobs (TASK-COVERAGE-01). Daemon-per-node repair remains a fleet follow-up.
- H5. **Idle-card evidence:** live visual checks at 360/768/1280 px and the Google callback (A-011, auth-owned) block live dashboard acceptance.

**Blocked items**
- B1. 2.3 is blocked on 2.1, 2.2 and H2.
- B2. 2.5 is blocked on tr-plugin-meta-harness: the catalog task and its output must be proven there, and this checkout cannot see them.
- B3. 3.2/3.3 wait on the verified CLI contract (2.1) and ALL_AUTOMATIONS Phase 3.
- B4. 1.3's crash-replay proof needs a real daemon or a core `runDuePluginTasks` fixture with an interrupted run.

**Dependencies on other repositories**
- `tr-plugin-meta-harness`: owns `orchestrate`, the usage queue/priority, preflight, the daily catalog manifest task, and the managed process manager read by `adapters.mjs`. A change is needed there only if `orchestrate` lacks a non-blocking submit, a stable idempotency key or a job-id return suitable for scheduled use (to confirm from `orchestrate --help` full flag list: it has `--priority`, `--node`, `--cwd`, `--read-only`, `--peer-workspaces`; idempotency flag not seen). Do that work directly per rule 4.
- `tr-plugin-composable-cli`: owns the command registry, scope/risk and digest. Bindings depend on its `resolve`/`registry` modules (`bindings.mjs:64-65`) and on a core with provider-aware dispatch (≥ 3.52.10).
- `total-recall` core: `runPluginCommand`, task envelope, SSSS operation service, plugin record store, daemon `runtime.daemon` hook. Pinned dev dependency 3.52.20.
- `tr-plugin-operator-alerts`: failure escalation (`scheduler.mjs:129`). Alert-responder jobs must use priority `critical`.
- `tr-plugin-mesh`: node discovery and peer transport. The cloud/MacBook runners are in TASK-COVERAGE-01.
- `tr-plugin-auth`: A-011 callback mismatch; no credentials in bindings.
- `tr-plugin-ai-models`: only for application-runtime model resolution, not Automations scheduling.
- Portfolio Site (iiiii): the Jobs composed binding lives there and is excluded from this scope.

## 7. Recommended next actions (Phase 2 inputs)

1. Update the five project docs (audit first) with: bindings exist; dispatch contract replaced by orchestrate; local-file persistence decision; stale counts.
2. Resolve H3 decisions with Greg, then rewrite FR-2/NFR-2/NFR-3 and the plan tasks as in §2.
3. Confirm `total-recall meta-harness orchestrate --help` full flags for a non-blocking submit and idempotency. If missing, add them directly in tr-plugin-meta-harness.
4. Implement 1.3 (stable idempotency key and an interrupted-claim spec) before any live agent binding.
5. Then 2.1, 2.2 specs, and one authorized live run (2.3) with a receipt linked in the tracker Action Log.
