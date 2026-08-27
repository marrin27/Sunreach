# Plan: Test Quality Assessment & Coverage Improvement

## Context
- **Project:** Sunreach (app_noticias) — React SPA, Jest + RTL, 60+ test files, 311 tests
- **Current state:** Tests pass (after recent spa→eng migration), but 10 `act()` warnings indicate flakiness risk; no active coverage config; stale coverage artifacts exist
- **Goal:** Audit test quality, establish real coverage baselines, fix outdated/fragile tests, and improve test infrastructure

---

## Phase 1 — Baseline & Audit

### 1.1 Run current test suite cleanly
- Run `npm test` with `--verbose` and capture output
- Confirm the 10 `act()` warnings and identify which suites trigger them
- Document any current failures (expected: none after eng migration)

### 1.2 Enable and capture coverage
- Add `collectCoverage: true`, `coverageDirectory`, and `coverageReporters` to `jest.config.js`
- Add `test:coverage` script to `package.json`
- Run `npm run test:coverage` and save baseline report
- Identify modules with 0% or low coverage

### 1.3 Test inventory by domain
- Scan all `__tests__/` directories and `*.test.{js,jsx}` files
- Group tests into domains:
  - **API/HTTP layer** (`src/api/`)
  - **Repositories & data access** (`src/features/*/repositories/`)
  - **Navigation & routing** (`src/application/routing/`, `src/application/navigation/`)
  - **Contract tests** (files matching `*.contract.test.*`)
  - **Hooks** (`src/**/hooks/__tests__/`, inline hook tests)
  - **Components** (`src/components/**/__tests__/`, inline component tests)
  - **Adapters** (`src/interfaces/*/adapters/__tests__/`)
  - **Schema & data contracts** (`src/dataSource/__tests__/`, `src/contracts/`)
  - **Utilities** (`src/utils/`)
- For each domain record: file count, test count, approximate coverage, quality rating

---

## Phase 2 — Fix Outdated & Fragile Tests

### 2.1 Fix brittle source-code assertions
- **File:** `src/interfaces/Home/hooks/__tests__/useHomeInteractions.test.jsx`
- **Issue:** Uses `fs.readFileSync` to assert on hook source contents (lines ~138–151)
- **Fix:** Replace with behavioral assertions (e.g., verify navigation calls, verify contract creation via rendered output or mock callbacks)

### 2.2 Fix mock-soup component test
- **File:** `src/application/routes/__tests__/HomeRoute.test.jsx`
- **Issue:** Mocks 11+ modules; only asserts `listNews` called once
- **Fix:** Either reduce mocks to test composition/behavior, or convert to integration test using real child components with focused stubs

### 2.3 Stabilize i18n-dependent tests
- **Issue:** Tests assume default `"en"` locale, but `localStorage` leakage causes Spanish text mismatches
- **Fix:** In `src/setTests.js` or a shared test wrapper, explicitly set `localStorage.setItem("locale", "en")` and wrap `I18nProvider` with controlled locale

### 2.4 Address `act()` warnings
- Identify suites producing React 19 `act()` warnings:
  - `UserListsProvider` (ProfileEditorModal tests)
  - `SearchResultsView` (SearchResults page tests)
  - `HistoryController` (useHistoryController tests)
- Fix by wrapping async state updates in `act()` or using `waitFor`

---

## Phase 3 — Improve Test Infrastructure

### 3.1 Expand `src/test-utils/`
- Add `renderWithProviders.jsx`: shared wrapper providing `I18nProvider`, `FeedbackProvider`, `UserListsProvider`, `AppShellContext` with sensible defaults
- Add `testFactories.js`: factory functions for common entities (news items, users, forums, media) to replace hardcoded fixture objects
- Add `mockFactories.js`: shared mock creators for `AppShellContext`, `clientNavigation`, `httpClient`, `useNavigate`

### 3.2 Extract hardcoded test data
- Replace inline hardcoded entities (e.g., MongoDB ObjectIds, specific user handles) with factory-generated data
- Reduce brittleness when fixtures evolve

---

## Phase 4 — Fill Coverage Gaps

### 4.1 Identify uncovered modules
- From coverage report, list files with <80% coverage
- Prioritize:
  - Hooks without tests (`useAutomaticPagination`, `useFeedDetailComments` if applicable)
  - Utility functions in `src/utils/`
  - Edge-case paths in repositories (error branches)

### 4.2 Add targeted tests
- Write tests for highest-value gaps (business-critical paths, security-sensitive code)
- Re-run coverage and confirm improvement

---

## Phase 5 — Validation & CI Integration

### 5.1 Add coverage gate
- Set `coverageThreshold` in `jest.config.js` (e.g., 70% global minimum initially, raise over time)
- Or add `--coverage` to `test:ci` script without hard threshold for now

### 5.2 CI verification
- Run full suite in CI mode: `npm run test:ci`
- Verify no regressions and coverage artifacts are generated

---

## Success Criteria
- [ ] All 311 tests pass with zero failures
- [ ] `act()` warnings reduced to zero
- [ ] Coverage baseline captured (lcov + summary)
- [ ] Brittle source-code assertions removed from `useHomeInteractions.test.jsx`
- [ ] `HomeRoute.test.jsx` provides meaningful assertions (not just mock soup)
- [ ] `src/test-utils/` has at least 3 shared utilities (render wrapper, factories, mocks)
- [ ] `npm run test:coverage` script works and produces report
- [ ] CI pipeline runs `test:ci` successfully
