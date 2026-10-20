# Following Code Smells Remediation Plan

Remediate the 13 smells identified in the Following feature, prioritizing the cross-cutting ones (nav keys, Provider value memoization) before the feature-local ones.

**Status: implemented.** All phases below are done and verified.

## Context
- Frontend: React 19 + Vite + Jest, mock data gated by `isMockApiMode()`.
- Following feature lives in `src/interfaces/Following/`, with model in `src/interfaces/Following/model/followingPreferencesModel.js`.
- Baseline tests: 17 failed suites / 42 failed tests (pre-existing); build clean.

## Goals
1. Remove derived-state sync effect (smell 1).
2. Make follow preference booleans explicit, single-source (smells 2, 3).
3. Co-locate preference state + actions (smell 4).
4. Derive limit notice; move Escape to dialog/generic hook (smell 5).
5. Gate feedback on actual change; unify updater style (smell 6).
6. Canonicalize navigation destination keys across all asides (smell 7).
7. Move DOM control detection into child component (smell 8).
8. Memoize Provider values everywhere (smell 9).
9. Add error handling + unify data access path (smell 10).
10. Split unrelated data out of derived-data hook (smell 11).
11. Rename misleading identifiers; refactor transient feedback (smell 12).
12. Minor CSS/persistence/format cleanup (smell 13).

## Decisions (as implemented)
- Nav keys: reuse the existing canonical registry in `src/application/navigation/sections.js` and export `NAV_DESTINATIONS` derived from it. No new constants module — the registry is the single source of truth. Translated labels are never used as identifiers.
- Three-state booleans: `defaultFollowPreference()` returns a complete `{ isFollowing, notificationsEnabled }` boolean pair. `!== false` is gone.
- Provider value: `useSidebarActionsValue(handlers)` returns a `useMemo`-wrapped object; applied to all 14 call sites.
- Limit notice: derived as `attemptedFollowWhileLimited && !canFollowMore`.
- Escape: handled inside `ConfirmationDialog`; removed from the Following controller and from `useFollowState`.
- Data loading: `catch` sets `followingError`; single async repository path (`listFollowingUsers` / `listFollowingSuggestions`); the UI no longer calls the sync getters.

## Task list (all completed)

### Phase A — Cross-cutting
1. `NAV_DESTINATIONS` exported from `src/application/navigation/sections.js`; all `onNavigate(t(...))`, `onNavigate("Explore")`, `handleNavigate("explore")`, `onNavigateSection?.("Forums")` replaced across 6 asides, Following.page.jsx, Home.page.jsx, useHomeNavigationState.js, PostDetailAside, SettingsAside, NotificationsAside, SearchResults.page.jsx.
2. `useSidebarActionsValue` created; all 14 `value={{...}}` literals replaced with memoized values.

### Phase B — Following model & state
3. `followingPreferencesModel.js` rewritten: explicit booleans, single default, single rule owner.
4. `useFollowingPreferences()` created — sole owner of follow state and the only writer of mutations; `useFollowingUserActions` consumes it instead of raw `setProfilePreferences`.
5. Sync effect removed; preferences seeded through the preferences owner.
6. `showFollowLimitNotice` derived.
7. Escape handling moved into `ConfirmationDialog`.
8. Feedback gated on actual change; both handlers use functional updates.

### Phase C — Following data & structure
9. `catch` + `followingError` state + retry affordance (`FollowingLoadErrorState`).
10. Single async data path through the repository.
11. Explore trends moved out of `useFollowingDerivedData`; suggestions loaded via the repository.
12. `useFollowingDetailActions` renamed to `useFollowingUserActions`; `useTransientFeedback` rewritten with a single map, `TRANSIENT_FEEDBACK_DURATION_MS` constant, no dual export, and no leaked `feedbackMap`.
13. `closest('[data-following-control]')` removed; child buttons use `stopPropagation`.
14. CSS: `--three-column-aside-gap` deduped; `overflow-x: hidden` centralized in `AppThreeColumnScreen.module.css` and removed from 11 page modules; ephemeral preferences documented in `docs/MOCK_DATA.md`.

## Affected files (key)
- `src/application/navigation/sections.js` — `NAV_DESTINATIONS`.
- `src/hooks/useSidebarActionsValue.js` (new)
- `src/interfaces/Following/model/followingPreferencesModel.js`
- `src/interfaces/Following/hooks/useFollowingPreferences.js` (new)
- `src/interfaces/Following/hooks/useFollowingController.js`
- `src/interfaces/Following/hooks/useFollowingUserActions.js` (new; replaces `useFollowingDetailActions.js`, deleted)
- `src/interfaces/Following/hooks/useTransientFeedback.js`
- `src/interfaces/Following/hooks/useFollowingDerivedData.js`
- `src/interfaces/Following/Following.page.jsx`
- `src/interfaces/Following/parts/FollowingUsersSection/FollowingUsersSection.jsx`
- `src/interfaces/Following/parts/FollowingAside/FollowingAside.jsx`
- All 14 pages using `SidebarActionsProvider`
- `src/components/uiUtils/ConfirmationDialog/ConfirmationDialog.jsx` (Escape handling)
- `src/layout/AppThreeColumnScreen.module.css` (shared `overflow-x`)
- `docs/MOCK_DATA.md`

## Validation (final)
- `npm run build` — clean, 789 modules.
- `npm test` — 17 failed suites / 42 failed tests / 1156 passed: identical to baseline, no regressions.
- `npm run lint` — 58 errors / 41 warnings vs 60-error baseline: no new errors.
- Grep checks all pass: no `!== false`, no `value={{` outside a test fixture, no `data-following-control`, no stringly-typed nav calls.

## Open questions
- Follow/notification preferences are still local-only (no repository write path). Documented in `docs/MOCK_DATA.md`; the write path belongs in `following.repository.js` when a real endpoint lands.
