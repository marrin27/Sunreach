# Plan: Remove secondary detail paths — unify on routed-only post detail

**Date:** 2026-10-10
**Reference surfaces:** `useHomeInteractions` (the complex URL-sync `useEffect` that keeps local detail state coherent without URL updates) and `HomePostAdapter` (routed-first with local-state fallback)
**Decisions (resolved with user):**
- Target pattern: **routed-only everywhere** — every post-detail open navigates to `/u/{owner}/{postType}/{publicId}` (or `/f/...`); all embedded inline `NewsDetailPanel` surfaces are removed, including the one live instance (Notifications).
- Comment notifications keep landing on the comment: the routed detail route gains a `?comment=` deep-link (accepted as part of routed-only).
- The 18 pre-existing failing jest suites (missing `@/i18n/translateStatic`, parse errors, stale assertions — 1152 pass / 34 fail) are **out of scope**; validation uses targeted suites.

## 1. Current architecture (verified)

**Primary flow (the modern pattern — keep):** card click → `postBehaviorContract.onOpenDetail` → adapter → `openPostDetailIfAvailable` (`src/application/navigation/bridges/post/openPostDetailIfAvailable.js`) → `PostInteractionContext.openPostDetail` → `createPostNavigationContract.openPostDetail` (`src/application/navigation/bridges/post/postNavigationContract.js`) → `PostRouteService.buildDetailPath` (`src/application/routing/viewPaths.js`) → router navigates to the detail route → `PostEntityRouteHostConnector` → `PostEntityBrowserPage.jsx` renders `PostDetailPanel`/`OpinionDetailPanel`.

**Secondary path (the dead machinery — remove):** each list surface keeps `useDetailSelection` local state, adapters carry `onFallbackDetail` local branches, and 7 pages render an embedded `NewsDetailPanel` inline.

**Reachability verdict (production runs under `BrowserRouteHost`, which always mounts `PostInteractionProvider`):**

| Surface | Embedded panel reachable? | Reason |
|---|---|---|
| Home | **No — dead** | `HomeRoute.jsx:22-23` hardcodes `initialSelectedNewsId/OpinionId: null` (override beats page memory); URL-sync effect's detail-route branch never fires (flat route tree — Home unmounts on detail navigation); adapter fallback needs `openPostDetail` to be a non-function (impossible) |
| SearchResults | **No — dead** | Route scope never passes `initialSelectedNewsId`; memory persists `selectedNewsId` but the controller reads `initialSelectedNewsId` (key mismatch — write-only memory); `onFallbackDetail` → `openDetail` no-op (`routeFirst` default true) |
| TrendDetail | **No — dead** | `TrendRoute.jsx` `getPageProps` provides only `{ trendId, onCloseTrend }`; `initialSelectedNewsId` always defaults to null; "direct links" comment is stale — no route parses a news id |
| Profile | **No — dead** | `useProfileTimelineController` calls `useDetailSelection()` with no initial id; nothing sets local state in production; `afterOpen` writes `selectedNewsId` to memory but nothing reads it back |
| Lists | **No — dead** | `ListsRoute.jsx:17` hardcodes `initialSelectedNewsId: null`; `afterOpen` sets local state on every open but the page unmounts on routed success |
| Forums | **No — dead** | `ForumsRoute.jsx` scope omits selection keys; `resolveViewStateScopeInitials` maps only `initialSelected*` keys which memory doesn't provide (memory stores `selectedOpinionId`/`selectedNewsId` — key mismatch); `useForumsHydration` resets selection to null per route identity |
| **Notifications** | **Yes — live** | `viewStateScope.postSelection` rehydrates from page memory (`useNotificationsController` persists `postSelection`; `NotificationsRoute` doesn't override it). Panel shows on return from a routed detail. Also deep-links `targetCommentId` via `initialSelectedCommentId` — the routed detail does not support this yet |

**Dead-code inventory (secondary path):**
1. `src/hooks/useDetailSelection.js` — local selection state; `openDetail`/`openContribution` are no-ops whenever the provider is present (7 consumers, all listed above).
2. `onFallbackDetail` branches in 8 adapters: `HomePostAdapter`, `ProfilePostAdapter`, `ListDetailPostAdapter`, `AddNewsToListPostAdapter`, `HistoryPostAdapter`, `ForumPostAdapter`, `searchResultsPostAdapter`, `trendDetailPostAdapter` — only reachable when `openPostDetail` is absent (test-only).
3. Embedded `NewsDetailPanel` render branches: `Home.page.jsx:135-147`, `SearchResults.page.jsx:69-80`, `TrendDetail.page.jsx` (`selectedNews ?` layout), `ProfileTimeline.jsx` (~164-175), Lists page, Forums page, `Notifications.page.jsx:51-61`.
4. Home's reconciliation layer: `useHomeInteractions.js` URL-sync `useEffect` (74-139), `detailReturnSnapshotRef` (49), `captureDetailReturnSnapshot` (210-220), `handleCloseNewsDetail` snapshot restore (152-201), `selectedPostEntity`/`selectedPostEntityType`/`selectedNews` derivation (61-72).
5. Dead memory writes: SearchResults (`selectedNewsId`, `useSearchResultsController.js:210-214`), Forums (`selectedNewsId`/`selectedOpinionId`, `useForumsNewsActions.js:49-52,80-84`), Profile (`selectedNewsId`/`selectedOpinionId`, `useProfileTimelineController.js:152,165,178,193-197`), Notifications legacy fields (`selectedNewsId`/`selectedOpinionId`/`selectedPostEntity`, `useNotificationsController.js:99-105,130-136`).
6. Home's `handleOpenContributionShortcut` (`useHomeInteractions.js:141-150`) — calls the no-op `openContribution`. **Do not confuse with History's namesake** (`useHistoryController.js:369-375`), which is live (routes with `conversationMode: "contribution"`).
7. Legacy normalization in `postNavigationContract.js` — `readSelectionFromDetailOrigin`, `buildDetailOriginEntityFields`, legacy `newsId`/`opinionId` fields in `resolveDetailOrigin` (62-110) — kept alive only by Notifications' legacy memory writes.
8. `PostInteractionContext` typed openers `openNewsDetail`/`openOpinionDetail` (`PostInteractionContext.jsx:9-10,31-32,34-53,110-111`) — used by `PostCard.jsx:195-201` and Notifications; a normalization layer over the canonical `openPostDetail`.

**Must NOT touch (primary flow):**
- `usePostRouteBridge.js` + `postRouteScrollPolicy.js` (`getPostRouteEntityId`, `shouldRestorePostScroll`) — shared with the routed detail page's media-viewer return bridge.
- `createPostNavigationContract`, `openPostDetailIfAvailable` (keep as the guard helper), `useRememberState`/`useScrollRestore`/`usePersistOnUnmount` (scroll memory for return navigation), `NewsDetailPanel`/`PostDetailPanel`/`OpinionDetailPanel` components (rendered by `PostEntityBrowserPage`), `originViewPaths.buildPathFromOrigin` (return-path reconstruction; reads no selection fields).

## 2. Target architecture

- **Detail opening** = routed navigation only. Adapters call `openPostDetailIfAvailable` and ignore the boolean; no local fallback branches.
- **Detail rendering** = `PostEntityBrowserPage` only (`PostDetailPanel`/`OpinionDetailPanel`).
- **Comment deep-link** = `?comment=<id>` query param on the detail route → `PostDetailPanel.initialSelectedCommentId` (prop already exists, `PostDetailPanel.jsx:60`).
- **Return navigation** = unchanged (`closePostSelection`/`resolvePostReturnPath` with `originSnapshot`; scroll memory via `useRememberState`).
- **`useDetailSelection`** = deleted (zero consumers).

## 3. Implementation phases

### Phase 1 — Home (reference surface)
1. `src/interfaces/Home/hooks/useHomeInteractions.js`: remove `useDetailSelection` usage (33-41), `detailReturnSnapshotRef` (49), the URL-sync `useEffect` (74-139), `selectedPostEntityType`/`selectedPostEntity`/`selectedNews` (61-72), `handleCloseNewsDetail` (152-201), `captureDetailReturnSnapshot` (210-220), `handleOpenContributionShortcut` (141-150, 249). Drop now-unused imports (`shouldRestorePostScroll`, `getPostRouteEntityId` — the policy file itself stays; `usePostRouteBridge` still consumes it).
2. `src/interfaces/Home/adapters/HomePostAdapter.js`: remove `setSelectedNewsId`/`openContribution` params (24-25) and the fallback branch (43-47).
3. `src/interfaces/Home/Home.page.jsx`: remove the `NewsDetailPanel` import, the panel branch (135-147), and the props that exist only for it (`selectedPostEntity`, `selectedPostEntityType`, `detailConversationMode`, `handleCloseNewsDetail`, `handleDetailNewsUpdate`, `createNewsComment`).
4. `src/interfaces/Home/hooks/useHomeController.js`: remove `initialSelectedNewsId`/`initialSelectedOpinionId` params (28-29, 61-62) and dead return fields (121-124, 147, 156).
5. `src/application/routes/HomeRoute.jsx`: remove the `initialSelectedNewsId: null`/`initialSelectedOpinionId: null` scope keys (22-23).
6. Update `src/interfaces/Home/hooks/__tests__/useHomeInteractions.test.jsx` (line 68 exercises `openNewsDetail`) and any Home adapter tests to assert routed-only behavior.

### Phase 2 — Dead surfaces (SearchResults, TrendDetail, Profile, Lists, Forums, History)
For each surface: remove `useDetailSelection` usage, the adapter's `onFallbackDetail` branch, the embedded-panel render branch, dead `handleClose*Detail` handlers, and dead memory writes.
1. **SearchResults** — `useSearchResultsController.js` (76-82, 228, 210-214), `SearchResults.page.jsx` (69-80), `searchResultsPostAdapter.js`.
2. **TrendDetail** — `useTrendDetailController.js` (76-82, 267, 176-198 selection-hydration effect, 287-291), `TrendDetail.page.jsx` panel layout, `trendDetailPostAdapter.js`. **Keep** `beforeOpen: () => setInlineComposerVisible(true)` (composer visibility, not detail selection).
3. **Profile** — `useProfileTimelineController.js` (both `useDetailSelection` instances 38-49, `onFallbackDetail` 151/164, dead `afterOpen` writes 152/165/178/193-197, tab-clear effects 118-130, close handlers 170-179), `ProfileTimeline.jsx` panel branch, `ProfilePostAdapter.js` (keep `resolveRouteContext`/`originPath`).
4. **Lists** — `useListsController.js` (`useDetailSelection`, `onFallbackDetail`/`afterOpen` 173-178, close handler), Lists page panel branch, `ListDetailPostAdapter.js`.
5. **Forums** — `useForumsController.js` (both `useDetailSelection` instances 105-118), `useForumsNewsActions.js` (`onFallbackDetail` 48/79, `afterOpen` writes 49-52/80-84), `useForumsHydration.js` (selection rehydration 50-51 + config), Forums page panel branches, `ForumPostAdapter.js` (keep `resolveRouteContext`).
6. **History** — `useHistoryController.js` (selection state, `handleFallbackSelectNews`, `setDetailConversationMode` 355, `onFallbackDetail` 364, panel branch, simplify `handleCloseNewsDetail` 398-406), `HistoryPostAdapter.js`. **Keep** the live `handleOpenContributionShortcut` (369-375).
7. Rewrite adapter tests that assert fallback behavior (e.g. `HistoryPostAdapter.test.js` "uses local fallback only if there is no routed opening", `ForumPostAdapter.test.js`) to assert routed-only contracts.

### Phase 3 — Notifications (live consumer) + comment deep-link
1. **Comment deep-link:** `PostRouteService.buildDetailPath` (`viewPaths.js`) gains optional `commentId` → appends `?comment=<id>`; `postNavigationContract.openPostDetail` passes `options.commentId` through; `PostEntityRoute.jsx` reads the `comment` search param and forwards it to `PostEntityBrowserPage` → `PostDetailPanel initialSelectedCommentId`.
2. `src/interfaces/Notifications/hooks/useNotificationsDetailActions.js`: remove `selectedNewsIdFallback` (32), `selectedCommentId` state, `selectedNews` derivation (41-47); `handleOpenNotification` (49-86) reduces to: validate target against `newsById`, `rememberSnapshot()`, then canonical `openPostDetail({ entityType: "news", entity: news, options: { mediaId?, commentId: notification.targetCommentId } })`.
3. `src/interfaces/Notifications/hooks/useNotificationsController.js`: remove `routePostSelection`/`selectedPostSelection` (40, 64-75), legacy memory fields (99-105, 130-136 — persist `{ activeTab }` only), `selectedNews`/`selectedCommentId` returns.
4. `src/interfaces/Notifications/Notifications.page.jsx`: remove the `NewsDetailPanel` branch (51-61) — always render the list.
5. Update Notifications tests; add deep-link tests for `viewPaths`/`PostEntityRoute`/`PostEntityBrowserPage`.

### Phase 4 — Shared-layer unification
1. `src/components/posts/behavior/context/PostInteractionContext.jsx`: remove `openNewsDetail`/`openOpinionDetail` props and normalization handlers (9-10, 31-32, 34-53, 110-111); migrate `PostCard.jsx:195-201` to the canonical `openPostDetail({ entityType: itemType === ITEM_TYPE.opinion ? "opinion" : "news", entity: item, options })`.
2. `postNavigationContract.js`: remove `readSelectionFromDetailOrigin`, `buildDetailOriginEntityFields`, and legacy `newsId`/`opinionId` fields in `resolveDetailOrigin` (62-110) — nothing writes them after Phase 3. Keep canonical `postSelection`.
3. Delete `src/hooks/useDetailSelection.js` (zero consumers).
4. Update `PostInteractionContext.test.jsx` (typed-opener assertions) and `postNavigationContract.crossView.test.js` (legacy `selectedPostEntity` shape).
5. Optional follow-up (not required): consolidate the detail-close flow — `PostEntityBrowserPage` back button uses `navigate(fallbackBackPath)` while the contract exposes `closePostDetail` (resolves return path from `originSnapshot`).

## 4. Risks & mitigations

- **Comment notifications must land on the comment** — depends on the Phase 3 deep-link; during implementation verify `PostDetailPanel.initialSelectedCommentId` actually selects/scrolls to the comment (it flows into `panelProps` → `PostDetailContentComposer`).
- **Edit-in-detail no longer updates the origin feed in place** — `PostEntityBrowserPage`'s `onNewsUpdate`/`onCreateComment`/`onEditNews` are no-ops (`PostEntityBrowserPage.jsx:52-54`). Behavior change; follow-up ticket for detail-page edit propagation.
- **Media deep-links** (`/u/.../:mediaType/:mediaId`) rely on `usePostRouteBridge` — untouched; include media open/close in manual validation.
- **Tests currently pass by mocking provider absence** — adapter "fallback" tests assert the test harness, not production behavior; rewrite them in the same phase.
- **18 pre-existing failing suites** block full-suite green validation — out of scope (separate fix); validate via targeted suites.

## 5. Validation

- `npm run build`
- `npx eslint` on every changed file
- Targeted jest: all adapter tests (Home/Profile/ListDetail/AddNewsToList/History/Forum/SearchResults/TrendDetail), `postNavigationContract` tests, `PostEntityRoute`/`PostEntityBrowserPage`/`viewPaths` tests, `PostInteractionContext` tests, Notifications controller tests, `useHomeInteractions` tests
- Manual: (a) Home card click → `/u/...` URL → back restores list + scroll; (b) notification click → detail URL with `?comment=` → correct comment shown → back returns to notifications list (no embedded panel); (c) profile/list/forum/trend card clicks → routed detail; (d) browser back/forward; (e) media open/close on the detail page.

## 6. Out of scope

- The 18 pre-existing failing suites (missing `@/i18n/translateStatic`, duplicate-identifier parse errors, stale assertions in TrendDetail/SearchResults/Forums work).
- Detail-page edit propagation to origin feeds.
- Close-path consolidation (`closePostDetail` vs `navigate(fallbackBackPath)`).
