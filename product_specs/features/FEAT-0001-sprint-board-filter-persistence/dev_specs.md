## Source PRD
- Path: `product_specs/features/FEAT-0001-sprint-board-filter-persistence/prd_specs.md`
- Version basis: initial draft in this PR.
- Key verification target: PRD `## 5. Acceptance Criteria (Verification Layer)` items 1-6.

## Coding Mode
- Mode: SDD -> TDD.
- Sequence:
  1. Parse and freeze acceptance criteria from PRD.
  2. Write failing tests for persistence restore/save and invalid-title submission.
  3. Implement minimal logic to satisfy tests in `src/store.js` and `src/app.js`.
  4. Refactor without changing behavior.
- Guardrail: no UI-only change merged without corresponding tests for affected rules.

## Implementation Plan
1. Add storage utility functions in `src/store.js`:
   - `loadFiltersFromStorage(storage)`
   - `saveFiltersToStorage(storage, filters)`
   - input validation for `status` and `query`.
2. Update state initialization in `src/app.js`:
   - restore filters at boot.
   - prefill query input and active status button before first task render.
3. Wire persistence:
   - on status and query updates, call save helper.
   - wrap storage access in `try/catch` and no-op on failure.
4. Add form guardrails:
   - trim title before add.
   - set `ui.formError` for invalid values.
   - render inline error and clear on valid submit.
5. Keep API compatibility for existing store tests.

## Navigation Sequence (Mermaid)
```mermaid
sequenceDiagram
    participant U as User
    participant UI as app.js
    participant S as store.js
    participant L as localStorage

    UI->>S: loadFiltersFromStorage(L)
    S-->>UI: {status, query}
    UI->>UI: render initial filters + task list

    U->>UI: change status/query
    UI->>S: saveFiltersToStorage(L, filters)
    S->>L: setItem("sprint_board_filters", json)

    U->>UI: submit task form
    UI->>S: validate + addTask(...)
    alt invalid title
      S-->>UI: error
      UI->>UI: show inline error
    else valid title
      S-->>UI: new task list
      UI->>UI: render tasks + clear error
    end
```

## Test Plan
- Unit tests (`tests/store.test.js`):
  - `loadFiltersFromStorage` returns defaults when key missing.
  - `loadFiltersFromStorage` ignores malformed JSON.
  - `loadFiltersFromStorage` validates status/query types.
  - `saveFiltersToStorage` writes normalized filter payload.
  - title validation rejects whitespace-only input.
- UI behavior tests (lightweight, current stack compatible):
  - manual verification for active button and query restoration.
  - manual verification for inline error rendering/clearing.
- Regression:
  - existing tests for `addTask`, `toggleTask`, `filterTasks`, `getTaskStats` must remain green.

## Traceability
- PRD AC1 -> unit test: storage missing -> defaults.
- PRD AC2 -> unit test + manual check: persisted `done` restored to active filter.
- PRD AC3 -> unit test + manual check: query restored.
- PRD AC4 -> unit test: invalid status fallback.
- PRD AC5 -> unit test + manual check: whitespace title blocked with error.
- PRD AC6 -> unit test + manual check: valid submit adds task and clears error.

## Feedback to PRD
- Clarification needed: PRD AC2 and AC3 imply hard persistence; propose wording as best-effort due to browser storage constraints.
- Suggest adding explicit query max length in PRD section `3.1 Inputs` to avoid ambiguous behavior.
- Suggest adding accessibility acceptance criteria for error message announcement (`aria-live`) in PRD section `5`.
