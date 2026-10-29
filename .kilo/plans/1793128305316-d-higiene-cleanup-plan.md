# Plan: D. Higiene - cleanup duplicates, dead code, magic strings, JSDoc contradictions, context inconsistency

This plan resolves the hygiene issues found during investigation of the repo. It does NOT re-implement work already covered by `1793035432490-remaining-architectural-fixes.md` (phases A–H). Execute in the order below to minimize churn.

## 1. Consolidate duplicated pure helpers

Three pure helpers are duplicated with identical logic across modules. Consolidate them into `src/application/navigation/originViewPaths.js` (already the canonical home) and import from there everywhere.

| Helper | Current locations | Action |
|--------|-------------------|--------|
| `asObject` | `originViewPaths.js:27`, `postSelection.js:9`, `postNavigationContract.js:30` | Keep export in `originViewPaths.js`; remove local copies from `postSelection.js` and `postNavigationContract.js`; import from `originViewPaths.js` |
| `sanitizeRouteSegment` / `sanitizeSegment` | `originViewPaths.js:37` (exported), `postSelection.js:19` (private, same logic) | Remove `sanitizeSegment` from `postSelection.js`; import `sanitizeRouteSegment` from `originViewPaths.js` |
| `normalizeRoutePath` / `normalizePath` | `originViewPaths.js:49` (exported), `postSelection.js:31` (private, same logic), `postRouteScrollPolicy.js:9` (private, different logic — simpler type check) | Remove `normalizePath` from `postSelection.js`; import `normalizeRoutePath` from `originViewPaths.js`. For `postRouteScrollPolicy.js`, keep its simpler local `normalizePath` but document it is intentionally different, or replace with `normalizeRoutePath` if behavior is compatible (verify tests first). |

Risk: low — all are pure, tested functions. Update imports and re-run affected tests.

## 2. Unify `normalizeUserHandle` (two implementations, same name)

Two implementations exist with the same name but different signatures:

| File | Line | Signature | Behavior |
|------|------|-----------|----------|
| `src/application/navigation/originViewPaths.js:74` | `normalizeUserHandle(value)` | adds `@`, no fallback |
| `src/features/user/repositories/normalizers.js:33` | `normalizeUserHandle(handle, fallbackId)` | adds `@`, supports `fallbackId`, returns `null` for empty |

Callers import from both indistinctly. Decision needed:

**Q1**: Keep the richer signature (`handle, fallbackId`) as canonical in `features/user/repositories/normalizers.js` and make `originViewPaths.js` re-export it (or import from there), removing the duplicate?  
**Recommended**: Yes — canonical lives in `features/user/repositories/normalizers.js` (used by most callers already). `originViewPaths.js` imports and re-exports it, removing the local `normalizeUserHandle`.

Files affected: `originViewPaths.js`, `scopes.js`, `postNavigationContract.js` (via `normalizeOriginViewKey`), `useForumsController.js`, `useForumDetailController.js`, `home.selectors.js`, `useHomePostState.js`, `useOpinionDetailState.js`, `usePostDetailController.js`, `profileNavigation.js`, `forums.selectors.js`, `forums.mutations.js`, `forums.helpers.js`, `opinion/selectors.js`.

## 3. Remove dead code

| Issue | File | Line | Fix |
|-------|------|------|-----|
| Ternary no-op in `normalizeOriginViewKey` | `originViewPaths.js:65` | `return normalized === "forums" ? "forums" : normalized;` | Replace with `return normalized;` |
| `explore-search` key never reached | `originViewPaths.js:155` | `if (originViewKey === "explore-search") return buildSearchResultsPath();` sits after switch `default` return — unreachable | Remove the unreachable block. Verify `buildSearchResultsPath()` is still correct for `originView: "explore-search"` used in `useSearchResultsController.js:145,222` — if it should work, move the case into the switch before `default`. |
| `?? profilePath` no-op | `profileNavigation.js:25` | `appendReturnToQuery(profilePath, currentPath) ?? profilePath` — `appendReturnToQuery` always returns string | Remove `?? profilePath` |
| `onExitExploreSearch: () => {}` no-op | `BrowserRouteHost.jsx:112` | Empty handler passed to explore controller | Remove the prop from `BrowserRouteHost.jsx` and the corresponding consumption in `useExploreController.js` (verify no other consumer relies on it) |
| Double semicolon | `viewPaths.js:63` | `normalizeProfileHandleForPath(handle);;` | Remove extra `;` |

## 4. Replace magic strings

| Value | File | Line | Fix |
|-------|------|------|-----|
| `"profile:@tu_redaccion"` | `originViewPaths.js:114` | hardcoded fallback profile handle in `resolveOriginViewKey` | Extract to a named constant `DEFAULT_PROFILE_HANDLE` (or derive from config). Question needed below. |
| `"me"` placeholder | `ScopedProfileRouteConnector.jsx:23-24`, `profileNavigation.js:44` | handle "me" used as own-profile placeholder | Decide whether "me" is backend-reserved. If yes, keep as constant `PROFILE_SELF_HANDLE = "me"`; if no, replace with actual handle or undefined. |
| `"Opinion content"` | `postMediaRouteUtils.js:12` | `defaultAlt` hardcoded English string without i18n | Replace with `t("media.defaultAlt")` or a localized key. Verify i18n availability in that module context. |
| `origin: "news"` | `postMediaRouteUtils.js:16`, `PostCard.jsx:147` | Opinions tagged with origin `"news"` instead of their real type | Change to entity type (`"opinion"` when applicable) — verify against `PostCard` usage which may only render news. |

**Q2**: For `"profile:@tu_redaccion"` — extract to constant `DEFAULT_PROFILE_HANDLE = "@tu_redaccion"` and use it? **Recommended**: Yes. For `"me"` — treat as backend-reserved placeholder and expose as constant `PROFILE_SELF_HANDLE = "me"`? **Recommended**: Yes, unless user confirms backend does not reserve it.

## 5. Harden `query.js` open-redirect guard

`normalizeCandidatePath` (`query.js:12-18`) rejects non-string, non-`/`-prefixed, and `//`-prefixed values, but does **not** reject backslash-prefixed paths like `\/evil.com/@user` (starts with `/` and passes).

**Fix**: Add rejection for backslash-prefixed values: `if (trimmed.startsWith("\\")) return null;`

Risk: low — pure function, add test case.

## 6. Fix JSDoc contradictions

| File | Function | Contradiction | Fix |
|------|----------|---------------|-----|
| `viewPaths.js` | `buildProfilePath` | JSDoc says "applies lowercase conversion" (line 53) | `normalizeProfileHandleForPath` only strips `@`, does not lowercase (line 38) | Either add lowercase to `normalizeProfileHandleForPath` or correct JSDoc. **Recommended**: correct JSDoc to remove lowercase claim (lowercasing could break case-sensitive handles). |
| `postRouteService.js` | module | JSDoc says "no fallback chains" (line 8) | Code has fallback chains in `resolvePostEntityId`, `resolveForumRouteContextFromEntity`, `deriveScope` | Update JSDoc to reflect actual behavior, or implement fallback removal as separate task (out of scope here — covered by plan A/B). **Recommended**: update JSDoc to match code. |
| `authSession.js` | — | Claims about `remember`/localStorage persistence | Need to verify actual storage mechanism | Verify and correct JSDoc or remove stale claims. **Recommended**: verify storage mechanism and update JSDoc accordingly. |

## 7. Unify context hook behavior

`useViewStateScope` (`ViewStateScopeContext.jsx:43-45`) returns `null` outside provider; other context hooks in the repo may throw.

**Decision needed:**

**Q3**: Should `useViewStateScope` throw when used outside `ViewStateScopeProvider` (consistent with strict context hooks), or keep returning `null` (lenient, callers already guard)? **Recommended**: Keep returning `null` — callers already guard against null (e.g., `viewStateScope ? ... : ...`). Document this choice in JSDoc and add a note that other hooks should be aligned to this behavior if they currently throw.

Verify which other context hooks throw vs return null and align documentation, not necessarily behavior.

## 8. Route through router adapter, not `window.location`

`resolveBrowserCurrentPath` (`postNavigationContract.js:107-116`) reads `window.location` directly, bypassing the router adapter (`useClientLocation` / `clientNavigation`).

**Fix**: Refactor to accept a `getCurrentPath` callback injected via contract config (defaulting to a router-adapter-based implementation), or import `useClientLocation` if the module can use hooks (it currently is not a hook — it's a plain function). **Recommended**: Make `resolveBrowserCurrentPath` accept an optional `location` parameter injected by callers; `openPostDetail` passes the current pathname from the router adapter. This keeps the pure function testable without window mocks.

## 9. Deprecated `forumRoleLabels.js` (actively used)

`normalizeForumRole` and `getForumRoleLabel` are marked `@deprecated` but are actively used by `useForumsController.js:368` and `ForumDetailInfoPanel.jsx:38`. They provide plural-form normalization (`moderators` → `moderator`) and label translation that FORUM_ROLE constants alone do not.

**Decision needed:**

**Q4**: Remove `@deprecated` tags (functions are not actually deprecated — they're in active use with no replacement) or remove functions and inline the logic at call sites? **Recommended**: Remove `@deprecated` JSDoc tags since the functions are actively used and have no modern replacement. Keep functions as-is.

## Validation

- Unit tests: `originViewPaths.test.js`, `postSelection.test.js` (if exists), `postRouteScrollPolicy.test.js` (if exists), `selectors.test.js` (user normalizers), `viewPaths.test.js`
- Integration tests: `postNavigationContract.crossView.test.js`, `postMediaRouteUtils.test.js`
- Regression: full `src/application/navigation` and `src/features/user` test suites
- Lint/typecheck: run project lint and typecheck commands

## Migration notes

- All changes are backward-compatible at the call-site level (same function signatures, just relocated imports)
- No public API surface changes except removing deprecated `getUserByHandle`/`findUserByHandle`/`userExists` (already done in prior work)
- `normalizeUserHandle` signature unification: callers passing `fallbackId` keep working; callers without it still work
- Test after each subtask, not all at once
