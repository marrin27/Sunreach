# Plan: Rename all "post"-named files and directories to "post" (COMPLETED)

## Scope
Rename every file and directory whose name contains the substring `feed`
(case-insensitive: `feed`, `Feed`, `FEED`, and any mixed form) by replacing
that substring with `post` while **preserving the original case form**
(`feed`->`post`, `Feed`->`Post`, `FEED`->`POST`, etc.).

## Explicit exclusions
The following contain `feed` as a substring but refer to an unrelated
"user feedback" feature (toasts/context). They are **NOT** renamed:

- `src/components/feedback/FeedbackToastRenderer.jsx`
- `src/components/feedback/context/FeedbackContext.jsx`
- `src/interfaces/Following/hooks/useTransientFeedback.js`

(Their parent `feedback/` directories are also left untouched.)

## Approach
1. Enumerate all matching files and directories (case-insensitive), excluding
   the feedback files above.
2. Rename directories **bottom-up** (deepest first) so a renamed parent
   never invalidates a child's path mid-operation.
3. For each name, replace the `feed` substring with `post` using the same
   case mapping applied to the matched portion only.
4. After the filesystem moves, update every in-code reference that points at
   the old paths so imports/relative paths still resolve:
   - Relative/absolute imports inside `.js`, `.jsx`, `.mjs`, `.cjs`
     (e.g. `./feedCard/...`, `../feed/...`, `./feedRouteService`).
   - `@collections/feeds.json`, `@collections/feed_comments.json`,
     `@collections/feed_interactions.json`, `@collections/list_feeds.json`
     aliases in `vite.config.mjs` and `jest.config.js`.
   - `@/features/feeds/...`, `@/components/feeds/...`,
     `@/test-utils/feeds/...`, `@/i18n/locales/<lang>/feeds/...` aliases.
   - `src/application/navigation/bridges/feed/...` references.
5. Verify: run the test suite (`npm test`) and a build/typecheck
   (`npm run build` / lint) to confirm nothing broke.

## Verification
- After renaming, `grep -i` for any remaining `feed` in file/dir names
  (excluding the feedback files) should return nothing.
- `npm test` and `npm run build` must pass.

---

**Status**: ✅ COMPLETED
- File/directory names fully renamed
- Internal code identifiers updated to `post`
- Backward-compatibility aliases preserved in:
  - `src/features/posts/repositories/index.js`
  - `src/components/posts/index.js`
- Feedback feature excluded as intended
- Collection files (`feeds.json`, `feed_comments.json`, `feed_interactions.json`) kept for backend compatibility