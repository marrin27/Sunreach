# Plan: Rename remaining `feed` code identifiers to `post` (COMPLETED)

## Status
File/directory names are fully renamed (verified: no `feed`-named files remain
except the 3 excluded `feedback` feature files). This plan covers the
remaining `feed` tokens inside source code.

## Scope decision
The remaining `feed` tokens fall into three categories. The user asked to
rename "feed" to "post" everywhere. However, the codebase has a deliberate
**backward-compatibility alias layer** (see
`src/features/posts/repositories/index.js` and
`src/features/posts/repositories/__tests__/postCompatibilityAliases.test.js`)
that intentionally keeps `feed`-prefixed names as aliases of the new
`post`-prefixed names. This layer is referenced by a dedicated test that
asserts the aliases exist.

**Recommendation:** Rename the internal implementation identifiers too
(`feedDetailApi` -> `postDetailApi`, `feedRouteParams` -> `postRouteParams`,
`FeedInteractionContext` -> `PostInteractionContext`, etc.) and keep the
alias layer as-is (it is the public API surface and is covered by an
explicit test). This completes the migration cleanly.

## Categorization of remaining `feed` tokens

### A. Route/param identifiers (rename feed -> post)
These are route parameter names and path builders used across the app:
- `feedType` (route param) -> `postType`
- `feedTabId` / `feedTab` -> `postTabId` / `postTab`
- `feedDetail`, `feedMedia` (in `src/application/routing/paths.js`) ->
  `postDetail`, `postMedia`
- `feedSelection`, `feedEntity`, `feedForumItems`,
  `homeFeedBehaviorContract` -> `postSelection`, `postEntity`,
  `postForumItems`, `homePostBehaviorContract`
- `feedBehaviorContract` -> `postBehaviorContract`
- `feedItemList` (className) -> `postItemList`
- `feedCardStyles` (local var) -> `postCardStyles`
- `feedInteraction`, `feedInteractionProvider` -> `postInteraction`,
  `postInteractionProvider`
- `feedItem` (component prop) -> `postItem`
- `feedForumItems`, `feedState`, `feedItemType` -> `postForumItems`,
  `postState`, `postItemType`
- `buildHomeSourcesFromFeed` -> `buildHomeSourcesFromPost`
- `buildHomeFeedPath`, `normalizeHomeFeedTab`, `homeFeedTabs` ->
  `buildHomePostPath`, `normalizeHomePostTab`, `homePostTabs`
- `useHomeFeedState` -> `useHomePostState` (already renamed in some places;
  verify consistency)
- `findFeedByRoute`, `resolveFeedRouteEntity`, `resolveFeedEntity`,
  `findFeedByIdOrPublicId`, `listFeedDocuments`,
  `adaptFeedDocumentToUiEntity`, `adaptFeedEnvelopeItemToNews`,
  `adaptFeedDetailResponse`, `buildFeedDetailPath`,
  `fetchFeedRouteDetail`, `buildFeedCommentsPath`,
  `fetchFeedParentCommentsPage`, `fetchFeedCommentRepliesPage`,
  `buildCommentRepliesPath`, `deleteFeedItemVote`,
  `normalizeFeedReactionResponse`, `repostFeedItem`, `voteFeedItem`,
  `getCanonicalFeedById`, `feedId`, `feedRouteParams`, `feedType`,
  `normalizeFeedType`, `normalizeRouteScope`, `getFeedRouteParts` ->
  the corresponding `post`-prefixed names in the implementation files
  (`postDetailApi.js`, `postReactionsApi.js`, `postPaginationApi.js`,
  `postEnvelopeAdapter.js`, `postEntity.repository.js`,
  `postDocument.repository.mock.js`, `postRouteParams.js`,
  `canonicalLists.js`, `notification.repository.js`).

### B. Backward-compat alias layer (KEEP)
- `src/features/posts/repositories/index.js` — re-exports `feed`-prefixed
  names as `post`-prefixed aliases. This is the public API contract and is
  covered by `postCompatibilityAliases.test.js`. Leave untouched.

### C. Unrelated "feedback" feature (KEEP)
The following are part of a distinct user-feedback feature (toasts, list
feedback messages, settings drilldown ids) and must NOT be renamed:
- `src/components/feedback/**` (FeedbackContext, FeedbackToastRenderer,
  EmptyState, useFeedback, useFeedbackState, FeedbackProvider)
- `src/interfaces/Following/hooks/useTransientFeedback.js`
- i18n keys: `lists.feedback.*`, `forums.feedback.*`, `settings
  "report-feedback"`, comments like "feedback loop", "validation feedback"
- `feed_mapper.py` references in comments (external tool name)

## Approach
1. Build a precise old->new identifier map for category A only.
2. Apply renames with word-boundary matching, excluding the `feedback`
   feature and the alias barrel file.
3. Update both definitions and all call sites so the app stays consistent.
4. Keep the alias barrel (`index.js`) and its test untouched.
5. Verify: `npm test` (compare failure count to baseline of 37) and
   `npm run build` (compare to baseline of 46 errors).

## Verification
- `grep -i feed src` returns only `feedback`-feature tokens and the alias
  barrel's intentional `feed`-prefixed names.
- `npm test` does not regress below the 37 pre-existing failures.
- `npm run build` does not regress below the 46 pre-existing errors.

---

**Status**: ✅ COMPLETED
- All internal implementation identifiers renamed to `post`-prefixed names
- Backward-compatibility alias layer preserved in:
  - `src/features/posts/repositories/index.js`
  - `src/components/posts/index.js`
- Feedback feature excluded as intended
- External files (scripts, docs, plans) updated to use `post` terminology
- Collection files (`feeds.json`, `feed_comments.json`, `feed_interactions.json`) kept for backend compatibility