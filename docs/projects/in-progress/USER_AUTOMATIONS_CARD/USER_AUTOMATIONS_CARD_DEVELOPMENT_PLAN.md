# USER_AUTOMATIONS_CARD — Development Plan

> **Project Prefix**: `USER_AUTOMATIONS_CARD`
> **Kanban State**: 🏗️ In Progress
> **Author**: Antigravity
> **Date**: 2026-11-05
> **Based on Architecture**: `USER_AUTOMATIONS_CARD_ARCHITECTURE.md`

---

## Phase 0: Audit & First Principles
- [x] Audit logger collision and inventory parsing in `USER_AUTOMATIONS_CARD_AUDIT.md`.
- [x] Repair `parsePluginOutput` in host boundary to handle trailing network logs.
- [x] Author PRD and Architecture specifications.

## Phase 1: Card Implementation & Verification
- [x] Verify `decodeInventory()` handles multi-node JSON without throwing.
- [x] Verify scheduled tasks render across local and mesh nodes.

## Phase 2: Testing & Visual Inspection
- [x] Verify unit tests pass in this plugin.
- [ ] Visual inspection on `http://localhost:3000/plugins`.

## Focused operator blocks — 2026-11-08

Author distinct blocks for schedule inventory, run evidence, source scope and safe pending control. Validate them through the installed owner and run the package's existing tests. Exercise safe installed workflows and record separate evidence for any unavailable provider path.

## Operation coverage — 2026-12-03

1. Hand-author the two blocks with pointers verified against `bindings.mjs` and `place.mjs`.
2. Add the coverage assertion to `manifest.spec.mjs`.
3. Verify with `record.mjs . --home --json` (zero failures) and the focused manifest spec on the Mac mini.
