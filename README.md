# Frontend Demo (SDD + TDD Workflow)

This is a small frontend demo project that shows:

- A UI-first demo page (`index.html` + `src/app.js` + `src/style.css`)
- State logic isolated into pure functions (`src/store.js`)
- Unit tests for core behavior (`tests/store.test.js`)

## Run the demo

```bash
cd frontend-demo
npm run start
```

Then open `http://localhost:4173`.

## Run tests

```bash
cd frontend-demo
npm test
```

## Suggested SDD/TDD flow

1. Write or update behavior spec in plain language.
2. Add or update tests in `tests/store.test.js`.
3. Implement logic changes in `src/store.js`.
4. Wire UI behavior in `src/app.js`.
5. Re-run tests, then manually verify in browser.
