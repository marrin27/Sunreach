# Plan: Remaining architectural fixes (incremental)

This plan covers the unimplemented items from the original plan. Execute in order to minimize churn.

## A) Unify return/origin model (minimal, backward compatible)
- [ ] **A1. Canonical origin shape**: Define `PostDetailOrigin` with minimal fields `{ originViewKey, originPath, entityType, entityId, mediaId, snapshot? }`. Update `normalizeDetailOrigin` to produce this shape and accept legacy shapes.
- [ ] **A2. Single resolution order**: In `postNavigationPaths`/contract, resolve return path as: `detailOrigin.state` (if valid) → URL `returnTo`/`nonMediaReturnTo` → page memory by `originViewKey` → `buildPathFromOrigin(originViewKey, snapshot)` → fallback. Make pure/testable.
- [ ] **A3. Remove duplication**: Stop duplicating `originViewKey`/`originPath`/`snapshot` between top-level and `postSelection`. Derive from single source.
- [ ] **A4. Harden fallbacks**: Replace `??` chains that allow `""` to pass with explicit checks in `normalizeDetailOrigin` and `resolvePostReturnPath`.

## B) Break inverted dependencies
- [ ] **B1. Move media normalization**: Move `postMediaRouteUtils` dependencies (`inlineMediaViewer`, `normalizeMediaItem`) behind an app-layer interface or relocate used utils to `application/navigation/bridges/post/media/`. Remove `application` → `components` imports.
- [ ] **B2. Introduce ports for resolvers**: Create interface for `postEntityResolver`; inject or move to abstraction so `application` doesn't directly depend on `features` repos where possible.
- [ ] **B3. Decouple routing/navigation**: Extract shared types/constants to `application/routing/contracts`. Break import cycles by moving pure helpers.
- [ ] **B4. Data-free route building**: Ensure `buildDetailPath`/`buildMediaPath` don't call repos/cache; scope resolution via passed data or separate pure resolver.

## C) Single auth source of truth
- [ ] **C1. Choose owner**: Make `authSession` (module singleton) source of truth for tokens/user. Have `uiStore.isAuthenticated` derived/subscribed from it (one-way sync).
- [ ] **C2. Centralize guards**: Remove duplicate redirects - pick one (prefer `AuthSessionRouter`) and have `BrowserRouteHost` stop doing auth redirects.
- [ ] **C3. Sync/logout**: Subscribe auth changes to update uiStore; ensure logout clears via single path.
- [ ] **C4. Harden bootstrap**: Verify StrictMode safety with refreshPromise dedup.

## D) Section identity = stable id
- [ ] **D1. Use ids**: Change `resolveActiveSection` to return stable section id. Update consumers to use ids.
- [ ] **D2. Remove label comparisons**: Replace `"perfil"/"profile"` hardcoded label checks with id checks.
- [ ] **D3. Reactive labels**: Compute translated labels at render via i18n (don't rely on module-loaded `translateStatic` for identity).

## E) Normalize entities at boundary
- [ ] **E1. Create normalizers**: Add `normalizePostEntity(dto)`, `normalizeForumRef(dto)`, `normalizeUserRef(dto)` returning canonical shapes.
- [ ] **E2. Eliminate heuristics**: Replace repeated `newsId??opinionId??id` and forum/handle chains with normalizers.
- [ ] **E3. Centralize extraction**: Move all id/handle/forum extraction to normalizers used by post navigation/resolvers.

## F) Centralize routing knowledge
- [ ] **F1. Use ROUTE_PATHS everywhere**: Replace hardcoded strings in `AppRouter` with `ROUTE_PATHS` builders; generate routes from paths.
- [ ] **F2. Single post URL regex/source**: Extract post route pattern to one module used by builder/parser.
- [ ] **F3. Consolidate media matching**: Single helper for media segments (remove duplicate `includes("/photo/")`).
- [ ] **F4. Deprecate legacy `?media=`**: Handle via adapter.

## G) Split god functions & deduplicate
- [ ] **G1. Decompose openPostDetail**: Split into `prepareOrigin`, `resolveCanonical`, `buildTarget`, `navigate` - each pure/testable.
- [ ] **G2. Reuse disabled contract**: Already partially done; ensure BrowserRouteHost uses shared `createDisabledPostNavigationResult`.
- [ ] **G3. Extract usePostRouteBridge**: Split large hook into smaller focused hooks (URL parse, return path, scroll).

## H) Perf/structure cleanup
- [ ] **H1. Memoize contexts**: Ensure all context values memoized with correct deps.
- [ ] **H2. Fix lazy in render**: Move any lazy created in render to module scope.
- [ ] **H3. Layout route**: Consider making `BrowserRouteHost` a layout with `<Outlet />` to avoid remounts.
- [ ] **H4. Unify mechanisms**: Prefer URL as source of truth for search/composer; reduce duplicate state.
- [ ] **H5. Harden uiStore**: Memoize setters, guard storage, split contexts if needed.

## Validation
- [ ] Unit tests for normalizers, origin resolution, route builders, auth sync
- [ ] Integration tests for post open/close from different origins, media nav, auth flows, locale changes
- [ ] Regression tests pass

## Migration notes
Incremental execution. Keep backward compatible for `detailOrigin` shapes. Test after each phase.
