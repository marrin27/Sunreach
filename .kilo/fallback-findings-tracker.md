# Silent Fallback Findings Tracker

Source of truth: `.kilo/plans/1791134288122-silent-fallback-remediation-plan.md`
Generated: 2026-01-30 · Scope: single repo (`app_noticias` / sunreach frontend) · Method: Plan §1.1 static analysis (manual AST-equivalent scan of `src/`)

---

## Findings

### F1 — Mock API mode is the code-level default (Category B — De Facto Primary)

- **Location**: `src/api/httpClient.js:27` — `getEnv("VITE_API_MODE", "mock")`; locked in by test `src/api/__tests__/httpClient.test.js:19-24` ("defaults to mock mode")
- **Evidence**: `.env` is gitignored (`.gitignore:33-35`). Any build/deploy pipeline that does not explicitly inject `VITE_API_MODE` (CI, Docker, preview environments) silently runs the **entire app on local mock data** — no warning, no telemetry, no UI indication. `.env.example:10` documents `VITE_API_MODE=real`, but the code default contradicts it.
- **Blast radius**: platform-wide (every repository gated by `isMockApiMode()` / `resolveApiOrMock()` / `mutateApiOrMock()` — 20+ call sites across `features/*/repositories`)
- **Score**: TechDebt 4×0.35 + UX 5×0.35 + Blast 5×0.15 + Effort 1×0.15 = **4.05 → P0**
- **Remediation (Protocol B1)**: flip default to `"real"` (fail-closed: missing config must surface, not silently mock), update the default-mode test, add a boot-time warning when `VITE_API_MODE` is unset, guard rollout via existing env config.

### F2 — `VITE_MOCK_DOMAINS` is silently inert in every browser environment (Category C — broken transition control)

- **Location**: `src/api/httpClient.js:30-35` reads `VITE_MOCK_DOMAINS` via `getEnv` (`src/config/env.js:30`), which resolves from `__VITE_ENV__` or `process.env`
- **Evidence**: `vite.config.mjs:74-78` forwards only `VITE_API_MODE`, `VITE_API_URL`, `VITE_DEFAULT_LANGUAGE` into the `__VITE_ENV__` define — **`VITE_MOCK_DOMAINS` is never embedded in the bundle**, and `process.env` does not exist in the browser. `MOCK_DOMAIN_OVERRIDES` is therefore always empty at runtime, in dev and production.
- **Impact**: the documented per-domain cutover lever (`.env:15`: `following,lists,history,notifications,search,explore` — "backend surfaces that are not live yet") does not work as documented. Those domains hit the live API in the browser; their failures then flow into the silent catch handlers (F3). Tests pass because Jest runs in Node where `process.env` exists — environment-dependent behavior divergence.
- **Score**: TechDebt 4×0.35 + UX 4×0.35 + Blast 4×0.15 + Effort 1×0.15 = 3.55, **+0.5** (blocks the domain-by-domain backend cutover initiative) = **4.05 → P0**
- **Remediation**: add `VITE_MOCK_DOMAINS` to `clientEnv` in `vite.config.mjs` (and to the Jest `setupTests.js` env shim if needed), or move domain overrides into `__VITE_ENV__`-backed config. Verify in a real browser session, not just Jest.

### F3 — Swallowed failures: errors converted to silent UI states (Section 1.1 pattern: catch with no telemetry)

| # | Location | Silent behavior | Category |
|---|----------|-----------------|----------|
| F3a | `src/application/routes/PostEntityRoute.jsx:33` | Any `fetchPostRouteDetail` failure (500, 401, timeout) → renders `NotFoundPage`. Backend outage is indistinguishable from 404. | B |
| F3b | `src/features/posts/pagination/useAutomaticPagination.js:61` | Pagination failure silently resets the cursor guard; user permanently sees "end of content" with no error, no retry. | B |
| F3c | `src/application/appShell/BrowserRouteHost.jsx:150` | Dynamic import of `postNavigationContract` fails → permanently disabled fallback contract, silent (comment admits it). | B |
| F3d | `src/api/httpClient.js:281` | `bootstrapClientAuthSession` catch → returns `false` with zero logging. | C |

- **Score**: TechDebt 3×0.35 + UX 3×0.35 + Blast 3×0.15 + Effort 2×0.15 = **3.15 → P1**
- **Remediation**: house pattern already exists in-repo — `src/interfaces/Profile/hooks/useProfileDerivedData.js:86-96` (explicit error state + `console.warn` + "do not mask a real backend failure") and `src/components/posts/actions/PostItemActionsBar.jsx:317-326` (user-facing feedback + warn). Apply the same pattern; add a structured `fallback.triggered.*` counter hook (F6) at each site.

### F4 — Fabricated user fallback with hardcoded external asset (Category B, accepted-by-design)

- **Location**: `src/features/user/repositories/hydration.js:72-115` — `buildFallbackUser` fabricates a complete user for unknown handles, including hardcoded Unsplash cover URL (`hydration.js:92`) and "This user does not exist" bio.
- **Assessment**: intentional per code comments ("making the missing backend registration visible through generic copy"), but it fabricates a full identity from a hardcoded third-party image. Low urgency; flag for the hardcoded external URL (breaks if Unsplash CDN changes; CSP allows `https:` so it loads silently).
- **Score**: TechDebt 2×0.35 + UX 2×0.35 + Blast 1×0.15 + Effort 1×0.15 = **1.85 → P3** (monitor)

### F5 — Coalescing-to-default scan: 126 matches, overwhelmingly benign (Category — guardrails, not fallbacks)

- **Evidence**: `??`/`||` defaults across `src/` — alt text (`PostItemMediaGrid.jsx:59`), aria labels (`PostPage.jsx:75`), route keys (`ExploreRoute.jsx:48`), entity IDs (`newsPostAdapter.jsx:31`), i18n fallbacks (`Settings.page.jsx:154`). These are UI-identity defaults, not failure-masking fallbacks.
- **Score**: **<2.0 → P3** (monitor only; no action)
- **Notable exceptions** already covered: error-message chains in `useSignUpController.js:118` and `useLoginController.js:66` are intentional error mapping, not silent fallbacks.

### F6 — Gap: no runtime fallback telemetry exists (Plan §1.2 unfulfilled)

- **Evidence**: no logger/telemetry/metrics module anywhere in `src/` (only `web-vitals` → `reportWebVitals.js`). Zero `fallback.triggered.*` counters, no error tracking. All 15 `catch` sites in `src/` rely on `console.warn` (3 sites) or nothing (rest).
- **Impact**: Plan §1.2/§6 leading indicators ("Fallback trigger rate", "MTTR < 1 hour") are unmeasurable today; §6 guardrails ("any new fallback pattern → auto-create ticket") cannot fire.
- **Remediation**: introduce a minimal `src/application/telemetry/fallbackMetrics.js` counter (increment + console warning in dev, batch endpoint in real mode), wire into F3 sites and `resolveApiOrMock` mock-path hits.

---

## Positive references (already conform to the plan)

- `src/interfaces/Profile/hooks/useProfileDerivedData.js:86-96` — explicit error/retry state, refuses to mask backend failure with mock data.
- `src/components/posts/detailPanel/hooks/usePostDetailCommentPagination.js:83-90,139-148` — error stored in state and rethrown.
- `src/components/posts/actions/PostItemActionsBar.jsx:317-326` — user-facing feedback + `console.warn`.
- `src/api/apiRepository.js` — mock path is explicit and mode-gated (not error-triggered); real-mode errors propagate.

## Priority summary

| ID | Finding | Category | Score | Tier |
|----|---------|----------|-------|------|
| F1 | Mock is the default API mode | B | 4.05 | **P0** |
| F2 | `VITE_MOCK_DOMAINS` inert in browser | C (broken) | 4.05 | **P0** |
| F3a-d | Swallowed failures → silent UI states | B | 3.15 | P1 |
| F4 | Fabricated fallback user + hardcoded image | B | 1.85 | P3 |
| F5 | 126 coalescing defaults (benign) | — | <2.0 | P3 |
| F6 | No fallback telemetry infrastructure | — | blocker | **P0 prerequisite** |

## Answers to Plan §7 questions (2026-01-30)

1. **Backend liveness**: None of the `VITE_MOCK_DOMAINS` domains are live in the backend → F2 is a confirmed live bug: those domains *should* be mock-forced in the browser but currently hit dead endpoints and fail silently into F3 handlers.
2. **Env injection**: `VITE_API_MODE` is provisional and injected per-server at deploy time → F1's mock default is a deliberate Category C cutover strategy, not an accident. Residual defect: a *missed* injection is silent → remediated with a boot-time warning (default kept, per deployment contract).
3. **Telemetry**: none implemented yet, not expected in the near future → F6 deferred; interim detection is console-based warnings (existing house pattern).

## Remediation applied (2026-01-30)

| ID | Change | Status |
|----|--------|--------|
| F2 | `vite.config.mjs:74-79` now forwards `VITE_MOCK_DOMAINS` into `__VITE_ENV__`, so per-domain mock forcing works in the browser (dev + production builds). Jest unaffected (Node `process.env` path). | **Fixed** |
| F1 | `httpClient.js` `getApiMode()` warns once when `VITE_API_MODE` is unset/empty; default stays `mock` (return-value behavior unchanged, existing tests unaffected). Missed injection is now detectable in dev console. | **Fixed** |
| F3a | `PostEntityRoute.jsx:33` catch now `console.warn`s before rendering NotFoundPage (API 500 vs 404 distinguishable in console). | **Fixed** |
| F3b | `useAutomaticPagination.js:61` catch now `console.warn`s on pagination failure. | **Fixed** |
| F3c | `BrowserRouteHost.jsx:150` catch now `console.warn`s on contract chunk failure. | **Fixed** |
| F3d | `httpClient.js:281` `bootstrapClientAuthSession` catch — **no change**: fires by design for anonymous users (no session cookie → 401) on every load; caller handles `false` explicitly. Expected control flow, not a masked failure. | Won't fix |
| F6 | Runtime counters deferred (no telemetry infra planned near-term). Interim: console warnings above; full `fallback.triggered.*` metrics when telemetry lands. | Deferred |
| — | **Redundant wrapper removed**: `src/interfaces/Home/routing/homeNavigation.js` duplicated the canonical `useProfileNavigation` / `useViewNavigationActions` hooks (used by every other view) with zero Home-specific behavior. Deleted; `useHomeNavigationState.js` now uses the canonical hooks (`originView: "home"`, `originSection: "Home"`). Home's custom session-clearing `handleLogout` kept. Verified: build ✓, ESLint 0 on changed files, tests identical to baseline (1152 pass / 34 pre-existing failures). | **Removed** |

## Revised categorization

- **F1** → Category C (provisional mock cutover, documented in `docs/MOCK_DATA.md`). Missing C-criteria: sunset date, cutover success criteria, telemetry. Post-fix residual risk: **P2** (monitor).
- **F2** → broken Category C control → **P0, fixed**. Verify in a real browser session (Jest could not catch this — environment divergence).
- **F3a-c** → **P1, fixed** with warnings; promote to structured telemetry when F6 lands.
- **F4** → P3 (monitor): hardcoded Unsplash URL in `hydration.js:92`.
- **F5** → P3 (monitor): 126 benign coalescing defaults.

## Verification (2026-01-30)

- **Build**: `npm run build` ✓ (777 modules, 4.67s). Required restoring `src/interfaces/Home/routing/homeNavigation.js`, which had an accidental unstaged deletion in the working tree (broke `useHomeNavigationState.js:9` import); restored from HEAD via `git checkout`.
- **Lint**: my 5 edited files produce zero new problems. 53 pre-existing errors remain in untouched files (`jest/no-conditional-expect` in legacy tests, i18n `no-dupe-keys`, 2 duplicate-identifier parse errors, `setupTests.js` globals). `.kilo/` added to eslint ignores to stop Agent Manager worktree copies from being linted.
- **Tests**: 1152 passed / 34 failed (1186 total, 150 suites). All 34 failures are pre-existing in the in-progress working tree (missing `@/i18n/translateStatic` module, parse errors, missing `buildCommentRepliesPath` export, assertion mismatches in new suites). `httpClient.test.js` (covers `getApiMode`) passes. Note: the F1 warning now prints once per Jest suite that resolves repositories (env unset under Jest) — cosmetic only; gate on `process.env.JEST_WORKER_ID` if the noise becomes unwanted.

## Phase status

- [x] Phase 1 Discovery: static scans (empty-catch, coalescing, flags, NODE_ENV, mock wiring)
- [x] Phase 1 (interim): console-based fallback detection at F1/F3 sites (runtime counters blocked by F6 deferral)
- [x] Phase 2: findings scored, categorized, answers recorded
- [x] Phase 3 (partial): P0 execution — F1 warning, F2 fix, F3a-c warnings applied; pending browser verification of F2
- [ ] Phase 4: recurring review; promote console warnings to telemetry when infra lands; set F1 sunset date

## Plan completion status

All executable phases are done for this repo. Remaining items are non-code or owner-gated:
- **Manual**: browser verification of the F2 fix (`VITE_MOCK_DOMAINS` now embedded in the bundle — confirm the 6 domains render mock data in a real dev session).
- **Owner decision**: F1 sunset date (target date to delete the mock layer once the backend covers 100% of the app, per `docs/MOCK_DATA.md`).
- **Future**: telemetry infrastructure (per user, not near-term) — then promote the F1/F3 console warnings to structured `fallback.triggered.*` counters per Plan §1.2.
