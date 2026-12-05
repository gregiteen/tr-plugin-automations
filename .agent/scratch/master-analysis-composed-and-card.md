# Phase 1 analysis: COMPOSED_COMMAND_AUTOMATIONS and USER_AUTOMATIONS_CARD

Read-only analysis. No source or project doc was changed. Checkout HEAD `0125992`, package 1.4.9 (`package.json`, `plugin.json:5`), 2026-12-05.
I read all ten project docs, the ALL_AUTOMATIONS tracker, the AUTOMATION_HARNESS_ORCHESTRATION tracker, `cli.mjs`, `bindings.mjs`, `adapters.mjs`, `inventory.mjs`, `scheduler.mjs`, `plugin.json`, `ui/home.js`, `ui/automations.js` and the specs.
I did not run the test suite. Tracker test counts below are the trackers' claims, not my verification.

## 1. Summary

- COMPOSED_COMMAND_AUTOMATIONS: 8 of 8 tracker boxes are checked (`..._PROJECT_TRACKER.md:11-23`). Four are verified in code. Four rest on runtime or cross-repo evidence I cannot reproduce here (see §2).
- The code behind the project works as the docs describe. I found no code-level contradiction. Bindings, the scheduler path, digest and scope checks, and bounded stderr receipts are all implemented and tested.
- The tracker header says `Kanban State: Complete`. The folder is still in `in-progress/`, and the other four files say "In Progress". One post-fix scheduled run is still unobserved (§5).
- USER_AUTOMATIONS_CARD: the 2 open tasks are both in Phase 2 (`..._PROJECT_TRACKER.md:24-25`). The card's design predates the current source (§3). An archived copy of the same project already exists (§4).

## 2. COMPOSED_COMMAND_AUTOMATIONS: checked tasks against code

| # | Tracker task (line) | Verdict | Evidence |
|---|---|---|---|
| 1 | Inspect both CLI ownership paths and reproduce the baseline timeout (:11) | Evidence-only | The audit records the finding (`AUDIT.md:20`, C-04). It is a past test run, so there is no code to cite. |
| 2 | Register reusable commands as Automations bindings (:15) | Verified | `cli.mjs:8` lists `schedule`, `run` and `unschedule`. `cli.mjs:47-57` parses them. `cli.mjs:158-163` dispatches to `manageBinding`. `bindings.mjs:103-125` validates the name and cron and approves the command. It writes the binding atomically with a staged `wx` file, then renames it, mode 0600. `plugin.json:86-110` declares the three subcommands. Tests: `bindings.spec.mjs:36-51, 53-61, 112-116`. |
| 3 | Reuse daemon scheduling and show observed runs in inventory (:16) | Verified in code. Inventory path untested. | The scheduler appends `asTasks(readBindings())` for plugin `automations` at `scheduler.mjs:169-172`. `asTasks` is at `bindings.mjs:42-51`, and the task command is `run <binding-id>`. The plugin-tasks adapter merges the bindings and the last handled slot at `adapters.mjs:195-202`. `scheduledTasks` carries `binding_id` and `composed_command` at `adapters.mjs:89`. The composed-commands adapter marks a command `bound` or `definition` at `adapters.mjs:279-293`. Run-outcome matching reuses the manifest-task path at `adapters.mjs:218-229`. Tests: `scheduler.spec.mjs:170-192` and `bindings.spec.mjs:39-44` cover the scheduler. No spec covers the `adapters.mjs:195-202` binding merge or the `adapters.mjs:279-293` adapter. `inventory.spec.mjs` and `task-coverage.spec.mjs` never mention bindings. |
| 4 | Verify command ownership, scope, updates, removal (:17) | Verified | `approvedCommand` (`bindings.mjs:80-95`) runs the shadow check, resolves the command, and requires a registry record with a matching name and scope and risk `read` or `write`. It also requires a matching source SHA-256. The `schedule` branch is idempotent and re-approves on change (`:113-114`). `run` fails when the workspace moved or the command or digest changed (`:135-139`). `unschedule` removes only the binding file (`:130-133`). `validArgs` rejects `--yes` and `-y` (`:18-19`). Tests: `bindings.spec.mjs:48-50, 60, 93-110`. |
| 5 | Run the owner test suite and quality gate (:21) | Not re-verified | Evidence is Action Log rows at `:32-33, 36` (140 tests, gate passed). I did not re-run it. Phase 2 of this job should re-run on the Mini. |
| 6 | Bind and verify the iiiii handbook refresh (:22) | Not verifiable here | Bindings are node-local files (`bindings.mjs:17`, `~/.total-recall/automations/commands`). The proof is receipts on the Mini (`:31, :33`). Nothing in this checkout shows it. |
| 7 | Repair Jobs lookup and verify failure reporting (:23) | Reporting verified. Lookup fix is cross-repo. | Stderr and exit reporting: `bindings.mjs:12-13` (110 s budget, 1000-char tail) and `:140-158`. Output is redacted by `redactCredentialDiagnostics`, and the timeout and signal reasons are distinct. The scheduler merges the error and stderr into the receipt at `scheduler.mjs:215-218` and writes it at `:239`. The scheduled `run` timeout is the declared 125000 ms (`plugin.json:99`, via `scheduler.mjs:66-71`), which exceeds the 110 s child budget. Tests: `bindings.spec.mjs:63-91` and `scheduler.spec.mjs:170-192`. The "inherited state path" repair is in Composable CLI 0.4.4 (`ARCHITECTURE.md:15`, tracker `:35`). This repo has no `TR_PLUGIN_STATE_DIR` handling. I could not verify that part here. |
| 8 | Replace the Jobs command's interactive Mesh transport and verify the re-approved binding (:24) | Not verifiable here | The change is `scripts/publisher/register-commands.mjs` in the portfolio repo (tracker `:38`, `ARCHITECTURE.md:17`). The deadlines `COMMAND_TIMEOUT_MS = 110_000` (`bindings.mjs:12`) and the 125000 ms declaration (`plugin.json:99`) are consistent with the plan's 90/100/110 s ladder. |

Open or unverified items:

- Task 8 and the Jobs half of task 7 depend on repos outside this checkout.
- The tracker itself says "The next cron slot has not occurred" (`:39`). The only evidence of success after the fix is two manual runs (22:03Z and 22:06Z on 2026-12-01). Whether the 08:30 America/Denver slot on 2026-12-02 and later ran clean has not been checked. The audit's Jobs incident is a scheduled-run failure, so a scheduled receipt is the stronger proof.
- The tracker log names Automations 1.4.8 for the stderr work. Package and manifest are now 1.4.9 (`plugin.json:5`). That is harmless drift.

Code observations (no action taken, for Phase 2 to decide):

- `adapters.mjs:283` filters `composed-commands` bindings to `binding.cwd === workspace`. The plugin-tasks path lists all bindings from `ctx.home` (`:196`). A binding made from another workspace shows as a scheduled task but not as `bound` on the command record. This fits the PRD's per-workspace scoping and looks intended, but it is unspecified.
- `adapters.mjs:196` reads bindings only if the `automations` plugin appears in the installed list. `scheduler.mjs:169` does the same by plugin id. That is consistent.
- A binding's `not_before` is `createdAt` (`bindings.mjs:47`). An update therefore resets the catch-up boundary. That is covered by the `scheduler.mjs:183-193` logic but has no explicit test.

## 3. USER_AUTOMATIONS_CARD: the 2 open tasks

Both sit under `### ⏳ Phase 2: Testing & Visual Verification` in `USER_AUTOMATIONS_CARD_PROJECT_TRACKER.md`. The plan's Phase 2 box `Visual inspection on http://localhost:3000/plugins` (`DEVELOPMENT_PLAN.md:22`) mirrors the second one. There are no explicit task IDs, so I name them here:

- **UAC-OPEN-1** (`TRACKER.md:24`): "Complete source and CLI acceptance [ALL_AUTOMATIONS Phase 2] before signing off the dashboard. Verify partial and unavailable states against the same installed CLI data."
  - Proposed disposition: **merged**. The box points at ALL_AUTOMATIONS Phase 2, which still has its own open boxes: A-014, A-015, A-016 and the adapter and verification items (`ALL_AUTOMATIONS_PROJECT_TRACKER.md:33-35, 37-41, 43`). The card Audit already says the ALL_AUTOMATIONS tracker "owns runtime, source, cancellation and packaging verification" (`AUDIT.md:48`).
  - The UI half is already tested. `ui/automations.spec.mjs` covers incomplete discovery (`:28-40`), unsupported coverage (`:71-77`) and error clearing (`:79-89`).
- **UAC-OPEN-2** (`TRACKER.md:25`, `DEVELOPMENT_PLAN.md:22`): "Inspect card rendering on `http://localhost:3000/plugins`."
  - Proposed disposition: **merged** into ALL_AUTOMATIONS Phase 3/4. Its open items are the live 360/768/1280 px inspection (`ALL_AUTOMATIONS_PROJECT_TRACKER.md:50, 59`) and the authenticated dashboard acceptance gated on A-011 (`:65`).
  - It is also partly **obsolete as worded**. The card no longer exists as described. There is no `ui/card.js` and no `<tr-automations-card>`. `plugin.json:156-179` declares one panel element, `tr-automations`, with module `ui/home.js`. `ui/automations.js:2` only re-exports it. `manifest.spec.mjs:14-16` asserts `card_face` is undefined. Core's card-face contract no longer applies. Whoever merges this should reword it as "inspect the Automations Home in the authenticated dashboard".

Checked but stale in the card docs (not among the 2 open tasks):

- PRD and Architecture still describe `ui/card.js`, `<tr-automations-card>` and `this.host.run('list', ['--json'])`. The real element calls `list --local` or `list` (`ui/home.js:89`) and uses `this.host.run`.
- The Audit scope still names `ui/card.js` (`AUDIT.md:16`). The test at `ui/automations.spec.mjs:185-188` asserts the current tag.
- The "focused operator blocks" work is checked in the tracker (`:39`). The audit says 4 blocks, then 6 (`AUDIT.md:59`, tracker `:44`). `ui/chunks/` now holds 7 files. That is stale-doc drift, not a defect, but the count claims should be reconciled.
- The "Fixed host `parsePluginOutput()`" Phase 1 boxes (`TRACKER.md:20-21`) are core changes that this repo cannot show.

## 4. Overlap, conflicts and ordering against ALL_AUTOMATIONS

1. **Duplicate active tracker (conflict).** ALL_AUTOMATIONS Phase 0 claims USER_AUTOMATIONS_CARD was transferred and archived: `:20-21` are checked, the Action Log row at 2026-10-30T03:59:16Z says "archive entire predecessor suite", and `:80` cites `docs/projects/archived/USER_AUTOMATIONS_CARD/`.
   - That archive does exist, with five files that differ from the in-progress copy.
   - A second, newer in-progress copy also exists with 2026-11-05 and 2026-11-08 additions.
   - Project-management rules forbid two active trackers for one scope. This copy should be consolidated into ALL_AUTOMATIONS and archived with a successor pointer, not simply deleted.
   - I cannot tell from the repo whether the in-progress copy was recreated on purpose or by a merge. Git log shows merges from `codex/tr-plugin-user-automations-sssschunks` (6956512, aae8092). That points to a merge resurrecting the folder.
2. **Card Phase 2 is a pure dependency on ALL_AUTOMATIONS Phase 2 and Phase 3/4.** Order: ALL_AUTOMATIONS A-014, A-015 and A-016 first, then the interface verification items (`:50, :52, :59`). A-011 (Google callback, auth plugin) gates live acceptance (`:65`, `:99-100`).
3. **COMPOSED_COMMAND_AUTOMATIONS has no ALL_AUTOMATIONS conflicts but shares code and a boundary.**
   - ALL_AUTOMATIONS Phase 2 has an open box "Add plugin schedule/history, task/research, daemon... and composed/workflow/trigger-binding adapters" (`:38`). The `composed-commands` adapter (`adapters.mjs:279-293`) and the plugin-task binding merge are in the code, and that adapter box is still unchecked.
   - The Action Log records the composed-command integration in ALL_AUTOMATIONS' log too (`2026-12-01T22:01Z`, 1.4.9). The two trackers describe the same releases. COMPOSED is the detailed record, and ALL_AUTOMATIONS should link it instead of restating it.
   - ALL_AUTOMATIONS has 2026-11-30/12-01 sub-sections that overlap COMPOSED's area: scheduled failure recovery (`:131-141` area), "Dream", the exit-124 normalization, and the Jobs binding note ("The owning workspace is excluded from this repair", 2026-12-01T20:40Z). COMPOSED then did exactly that repair. The ALL_AUTOMATIONS note is superseded by COMPOSED's rows `:34-39`.
4. **Ordering of this owner's work (proposal).** (a) Reconcile the duplicate card project into ALL_AUTOMATIONS. (b) Add the missing adapter specs for `adapters.mjs:195-202` and `:279-293`. (c) Observe a real scheduled Jobs run and close COMPOSED. (d) Move COMPOSED to `completed/`, or update its Kanban State to match the folder.
5. **AUTOMATION_HARNESS_ORCHESTRATION is a separate project** (trigger bindings through Metaharness dispatch, all open except 2.4). The name "bindings" overlaps with COMPOSED's command bindings. They are different mechanisms: SSSS trigger bindings versus `~/.total-recall/automations/commands/*.json`. Neither doc cross-references the other. A cross-link would prevent confusion.

## 5. Holds, approval gates, blocked items, cross-repo dependencies

Holds and gates:

- No hold appears in the ten docs. ALL_AUTOMATIONS says "no release is authorized here" (`:63`) and "remote writes are not authorized in this job" (`:127`). Those are scoped to earlier jobs, not standing holds on COMPOSED or the card.
- This job's brief forbids source changes and commits. The harness commits.
- Release and publication of any follow-up must follow the standing rule to push and release in the same pass. ALL_AUTOMATIONS asks for a separate operator decision on release (`:63`), and that item is unresolved. Phase 2 must decide whether it applies.

Blocked items:

- **A-011** Google callback mismatch (auth plugin) blocks live dashboard acceptance, so it blocks UAC-OPEN-2 and the ALL_AUTOMATIONS 360/768/1280 check.
- **DREAM-TIME** and the Dream 74-target resume items are open in ALL_AUTOMATIONS and are not part of COMPOSED or the card.
- **TASK-COVERAGE-01** fleet follow-up (remote runners, Hermes node) needs remote writes that were not authorized earlier.

Cross-repository dependencies:

- Composable CLI (0.4.4): the store-path repair and the registry and resolution modules that `bindings.mjs:53-78` loads at runtime. `loadCommandOwner` also depends on core modules `plugin-loader`, `plugin-state`, `brain-locate`, `composed-command-resolution` and `cli-commands`. The comment at `bindings.mjs:66` notes pre-3.52.10 cores. The dev pin is `total-recall-brain` 3.52.20 (`package.json`).
- Portfolio repo: `scripts/publisher/register-commands.mjs` (Jobs command body and `mesh exec --timeout 90` transport) and its push gate on the Mini.
- Mesh (`mesh exec` versus `mesh ssh`) and operator-alerts (`scheduler.mjs:129-144`).
- Core for card work: the host `parsePluginOutput` fix, AUTO-12 and AUTO-13 (core launch plan), and PluginsPage tests.
- Mac mini, as the sanctioned gate node. All repository gates should run there.

## 6. Suggested follow-ups for later phases

1. Re-run the owner gate on the Mini and record the real count (the tracker claims 140 at 1.4.8/1.4.9).
2. Add specs for the `plugin-tasks` binding merge (`adapters.mjs:195-202`) and the `composed-commands` adapter (`:279-293`).
3. Read the Jobs binding's last scheduled receipt on the Mini: `total-recall automations show plugin-tasks:287dfcdae91edbce5900 --local --receipt`. Close COMPOSED only when a post-fix 08:30 slot shows exit 0.
4. Resolve the Kanban State mismatch in COMPOSED and move it to `completed/` only after item 3.
5. Mark UAC-OPEN-1 and UAC-OPEN-2 as merged into ALL_AUTOMATIONS, reword the card docs to the real `tr-automations` Home, then archive the duplicate in-progress card folder with a successor pointer. Do not do this before the owner approves moving it.
