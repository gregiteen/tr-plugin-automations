# USER_AUTOMATIONS_CARD — PRD

> **Project Prefix**: `USER_AUTOMATIONS_CARD`
> **Kanban State**: 🏗️ In Progress
> **Author**: Antigravity
> **Date**: 2026-10-25
> **Based on audit**: `USER_AUTOMATIONS_CARD_AUDIT.md` (Complete, `1538c69088a33cee2a6cdd0795e52fa6eee1fe40`)

---

## 1. Product Objective
Modernize the `<tr-user-automations-card>` interface for `tr-plugin-user-automations` (1.0.3). Replace legacy markup with an authentic multi-screen console providing domain operations across `scheduled`, `nodes`, `audit`, `run`.

## 2. Operator Experience
Operators inspect operational telemetry, review logs, dispatch commands, and verify runtime state directly within the embedded card interface.

## 3. Functional Requirements
### FR-1: Domain Screen Navigation
- Provide tabs for screen switching across `scheduled`, `nodes`, `audit`, `run`.
- Maintain selected screen state locally with smooth transitions.

### FR-2: Design Token Palette
- Utilize CSS custom property variables declared in `ui/DESIGN.md`.
- Ensure dark mode aesthetics match the surrounding workbench environment.

### FR-3: Touch Targets and Accessibility
- Enforce 44px minimum bounding boxes on clickable controls.
- Provide accessible focus indicators and respect reduced motion preferences.

### FR-4: Authentic Data Integration
- Connect controls directly to plugin CLI operations through host execution channels.
- Display genuine host metrics without simulated data generators.

### FR-Legacy: Legacy Code & Template Eradication
- Eradicate legacy copied template markup including metric strips, terminal deck readouts, and card layout wrappers.
- Prohibit simulated metrics or synthetic interval timers; all values must derive from authentic host execution channels.
- Enforce full design token integration declared in the design specification.

## 4. Constraints
- **Zero Templates:** Every control is custom crafted for the specific domain.
- **No Preposition Endings:** Document copy adheres strictly to grammatical standards.
