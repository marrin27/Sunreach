# Phase 3 Plan: Remaining Mixed-Concern Handler Refactoring

## Scope

Phase 2 (completed) extracted 8 interface orchestration hooks and eliminated
duplicated snapshot logic in History/TrendDetail. This Phase 3 targets the
~12 remaining handlers that still inline the "domain state + view-memory +
routing" pattern, grouped into two buckets.

## Baseline verification

- Tests: `npm test` -> 1156 passing, 42 pre-existing failures (unchanged).
- Lint: `npm run lint` -> 109 problems, all pre-existing (no new errors).
- No test file changes; no new tests required (behavior-preserving refactor).

## Bucket A: Shell-navigation handlers via useViewNavigationActions (~10 handlers)

`useViewNavigationActions` (src/hooks/useViewNavigationActions.js) already owns
exactly the "snapshot + markRemembered + shell-callback-with-origin" sequence.
Forums, Notifications, and SearchResults already route through it. History,
TrendDetail, Profile, and Explore each re-implement it inline.

### A1. History (useHistoryController.js)
- `handleNavigate` (L203): `buildSnapshot()` + `onNavigateSection` -> delegate.
- `handleAddNews` (L208): `buildSnapshot()` + `onRequestAddNews({originView, originSection, stateSnapshot})` -> delegate with `getAddNewsPayload`.
- `handleLogout` (L217): `didRememberRef.current = true` + `onLogout` -> delegate.
- `handleOpenProfile` (L222): `getUserByHandle` + `buildSnapshot()` + `onOpenProfile(profile, {originView, originSection, stateSnapshot, originUserHandle})` -> delegate with `getOpenProfilePayload`.
- `handleAsideSearchSubmit` (L244): `buildSnapshot()` + `onSubmitGlobalSearch(query, {originView, originSection, stateSnapshot})` -> delegate.
- `handleEditNews` (L273): `buildSnapshot()` + `onRequestAddNews({...presetPost})` -> delegate with `getAddNewsPayload`.

### A2. TrendDetail (useTrendDetailController.js)
- `handleNavigate` (L185): `buildSnapshot()` + `onNavigateSection` -> delegate.
- `handleAddNews` (L194): `buildSnapshot()` + `onRequestAddNews({originView, originSection, stateSnapshot, originTrendId})` -> delegate with `getAddNewsPayload`.
- `handleBack` (L204): `buildSnapshot()` + `onCloseTrend` -> delegate (custom, not in hook; extract or inline minimal).
- `handleEditNews` (L220): `buildSnapshot()` + `didRememberRef.current = true` + `onRequestAddNews({...presetPost, originTrendId})` -> delegate with `getAddNewsPayload`.

### A3. Profile (useProfileController.js)
- `handleBackClick` (L99): `rememberProfileState()` + `didRememberRef.current = true` + `onCloseProfile` -> delegate (custom onClose; inline minimal).

### A4. Forums (useForumsController.js)
- `handleOpenProfile` (L201): `getUserByHandle` + `rememberForumsState()` + `didRememberRef.current = true` + `onOpenProfile(profile, {originSection, originView, stateSnapshot})` -> delegate with `getOpenProfilePayload`.
- `handleRequestForumCommunication` (L335): `rememberForumsState()` + `onRequestAddNews({forumId, composerMode, ...})` -> delegate with `getAddNewsPayload`.

### A5. Explore (useExploreController.js)
- `pendingSearchQuery` effect (L188): `rememberExploreState()` + `navigate(buildSearchResultsPath(...))` -> this is route orchestration, not a shell handler; see Bucket B.

### A6. Explore.page.jsx (L348)
- Trend item `onClick`: `rememberExploreState()` + `onOpenTrend(trendId, snapshot)` -> delegate to a controller-provided handler.

## Bucket B: Local tab-change handlers (~2 handlers)

The last remaining pure instance of the original exemplar pattern.

### B1. History `handleTabChange` (useHistoryController.js L185)
Combines `setActiveTab` + `onNavigatePath(buildHistoryTabPath(...))` + scroll reset.
Extract into `src/interfaces/History/hooks/useHistoryTabState.js`, mirroring
`useHomePostTabState`. The scroll reset is History-specific UI behavior, so it
stays as a side effect inside the hook (not a separate concern).

### B2. Explore `pendingSearchQuery` effect (useExploreController.js L188)
Combines `rememberExploreState()` + `navigate(buildSearchResultsPath(...))`.
Extract into `useExploreTabState` (extend existing hook) as
`handlePendingSearchQuery(query)`.

## Implementation order

1. **Extend `useViewNavigationActions`** with optional `getOpenProfilePayload`
   and `onCloseView` callbacks so A1-A4 can delegate without new hooks.
2. **A1 History** — delegate 5 handlers.
3. **A2 TrendDetail** — delegate 4 handlers.
4. **A3 Profile** — delegate `handleBackClick`.
5. **A4 Forums** — delegate 2 handlers.
6. **A6 Explore.page** — replace inline onClick with a controller handler.
7. **B1 History** — extract `handleTabChange` into `useHistoryTabState`.
8. **B2 Explore** — extract `handlePendingSearchQuery` into `useExploreTabState`.

## Verification

- `npm test` -> 1156 passing, 42 pre-existing failures (no regressions).
- `npm run lint` -> no new errors on touched files.
- `git diff --stat` shows only hook/controller files changed; no test files.