# Feature: Sprint Board Filter Persistence and Input Guardrails

## 1. Intent (Context Layer)
- Summary
  - Keep task filters/search stable across page refresh and prevent invalid task creation.
- Why this exists
  - Users lose context after reload today.
  - Empty or whitespace task names reduce board quality and increase cleanup work.
- Constraints
  - Must align with current implementation boundaries in `dev_specs.md` (`## Implementation Plan`, steps 1-4).
  - Must remain compatible with existing task state shape in `src/store.js`.
  - No backend changes; browser-only behavior.

## 2. System Boundary
- In Scope
  - Persist `status` filter and `query` search value in `localStorage`.
  - Restore persisted filters on app load.
  - Block add-task flow for blank/whitespace titles with inline UI feedback.
  - Add tests for persistence helper behavior and task-title validation.
- Out of Scope
  - Server-side persistence.
  - Multi-device sync.
  - Authentication or role-based permissions.

## 3. Behavior Specification (Core)
### 3.1 Inputs
- User selects a status filter: `all | active | done`.
- User types search query string.
- User submits task title and category.
- Browser provides `localStorage` read/write capability.

### 3.2 State Model
- Runtime state additions:
  - `filters.status: "all" | "active" | "done"`
  - `filters.query: string`
  - `ui.formError: string | null`
- Persistence state:
  - `localStorage["sprint_board_filters"] = { status, query }`

### 3.3 Business Rules
- On any filter/search change, persist `{status, query}` immediately.
- On load, restore persisted filters only when values are valid.
- If storage data is malformed, ignore and fall back to defaults.
- Task creation rejects titles that are empty after trim.
- On reject, no task is added and error text is shown.

### 3.4 Interaction / UI Behavior (if applicable)
- Filter buttons reflect restored status as active on first render.
- Search input is prefilled with restored query on first render.
- Submitting invalid title shows message below form and keeps input focused.
- Valid submit clears error state.

## 4. Edge Cases
- `localStorage` unavailable or throws -> app continues with defaults.
- Persisted status is unknown string -> default to `all`.
- Persisted query is non-string -> default to empty string.
- Very long query string -> accepted up to input max length; does not crash render.
- Title with only tabs/newlines/spaces -> treated as invalid.

## 5. Acceptance Criteria (Verification Layer)
- Given app has no stored filters, when page loads, then status is `all` and query is empty.
- Given user sets status to `done`, when page reloads, then `done` is active.
- Given user enters query `demo`, when page reloads, then query input equals `demo`.
- Given storage has invalid status `archived`, when page loads, then status falls back to `all`.
- Given user submits title with only whitespace, when form submits, then task count is unchanged and error is visible.
- Given user submits valid title after an error, when form submits, then task is added and error is cleared.

## 6. Non-Functional Constraints
- Performance
  - Filter persistence operations should complete within one frame budget under normal usage.
- Security
  - Persist only non-sensitive UI state (`status`, `query`); never store secrets.
- Data persistence
  - Persistence is browser-local only and best-effort; app behavior must degrade gracefully if storage fails.
