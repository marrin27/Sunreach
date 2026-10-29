# Plan: Fix architectural issues (auth/nav/routes/perf)

## Problem statement recap
Key issues identified:
1. **Multiple sources for "where I came from"**: query `returnTo`/`nonMediaReturnTo`, `location.state.detailOrigin`, page memory `postSelection`, bridge refs, `originViewKey`+snapshot. Redundant fields in `detailOrigin` (`originViewKey`/`postSelection.ownerViewKey`/`origin`, `originPath`/`snapshot` duplicated) create long `??` chains.
2. **Layer inversion**: `application` imports from `features/` (repos) and `components/` (media utils). `routing`<->`navigation` circular deps. Hard to test in isolation.
3. **Route functions query data**: `deriveScope`/`normalizeForumScope` depend on cached data (`getForumByRouteOrId`, `hasUserHandle`). Building a URL can depend on cache state; with real backend can fail silently.
4. **Auth triplicated**: module singleton `AUTH_STATE` + `uiStore.isAuthenticated` + `BrowserRouteHost` redirects. No single source of truth.
5. **Section identity = translated label**: `activeSection` treated as label, compared to hardcoded strings (`"perfil"/"profile"`), mapped back/forth; `translateStatic` module-loaded so not reactive to locale changes. Violates "never use labels as identifiers".
6. **Unnormalized entities at boundary**: repeated heuristics (`newsId??opinionId??id`, forum field chains, handle fallbacks) across ~5 files; contradicts "no fallback chains".
7. **Route knowledge dispersed**: `AppRouter` hardcodes strings despite `ROUTE_PATHS`, `postRouteService` repeats post URL regex 3x, `includes("/photo/")` in 2 places, legacy `?media=` mixed in.
8. **`openPostDetail` god function** (~90 lines, 8 responsibilities incl. network call).
9. **Duplicate disabled contract**: `BrowserRouteHost.createDisabledPostNavigationContract` identical to `postNavigationContract.createDisabledPostNavigationResult`.
10. **Perf/structure**: context objects recreated, `lazy()` in render, `BrowserRouteHost` remounts per route, duplicate search/composer mechanisms, large mixed contexts, ref guards.

## Goals
Reduce coupling, establish single sources of truth, eliminate redundant state, use stable ids not labels, centralize routing/normalization, keep changes minimal and backward compatible.

## Affected areas
- `src/application/auth/*` (authSession, useBootstrapSession, authApi, AuthSessionRouter)
- `src/application/state/uiStore.jsx`
- `src/application/appShell/BrowserRouteHost.jsx`, `AppComposerProvider.jsx`
- `src/application/routing/*` (paths, viewPaths, textTokens, resolveActiveSection, clientNavigation)
- `src/application/navigation/bridges/post/*` (postNavigationContract, openPostDetailIfAvailable, postNavigationPaths, postMediaRouteUtils, postRouteService)
- `src/features/posts/repositories/postEntity.repository*`
- `src/components/posts/**` (media utils used by application)
- `src/application/AppRouter.jsx`

## Concrete fixes (implementation-ready)

### A) Unify return/origin model
1. **Define canonical origin**: `PostDetailOrigin` with minimal shape `{ originViewKey (id), originPath, entityType, entityId, mediaId, snapshot? }`. Remove duplication (derive ownerViewKey/origin from single source; don't store both at top-level and in postSelection redundantly).
2. **Single resolution order**: state.detailOrigin (if valid) -> URL params (returnTo/nonMediaReturnTo) -> page memory (by originViewKey) -> reconstruct via buildPathFromOrigin(originViewKey, snapshot) -> fallback. Make each step pure/testable.
3. **Tighten normalizeDetailOrigin**: accept only canonical shape, drop redundant copies, log/normalize via single normalizer.
4. **Fix fallback chains**: replace `??` that lets `""` pass with explicit checks; centralize in `resolvePostReturnPath`.

### B) Break inverted dependencies
1. **Move media normalization** used by application to application boundary (e.g. `application/navigation/bridges/post/media/normalize*`) or inject via interface; avoid `application` importing `components/posts/*` directly.
2. **Introduce ports**: `postEntityResolver` accessed via interface/DI or move contract to domain; application depends on port, features implements.
3. **Decouple routing/navigation**: extract shared route types/constants to `application/routing/contracts`; break import cycles by extracting pure utils.
4. **Data-free route building**: `buildDetailPath`/route builders must not call repos/cache; resolution is separate (`resolveCanonicalPost`).

### C) Single auth source of truth
1. **Choose owner**: make `authSession` (module singleton) the source of truth for tokens/user; `uiStore.isAuthenticated` derived or synced one-way from it. Or have uiStore own auth state and authSession be pure storage.
2. **Centralize guards**: remove duplicate redirects (pick one: AuthSessionRouter or BrowserRouteHost). 
3. **Sync on changes**: subscribe to authSession changes to update uiStore; logout clears via single path and updates all consumers.
4. **Harden bootstrap**: ensure StrictMode double-invocation safe (refreshPromise dedup already exists).

### D) Section identity = stable id
1. **Use ids**: `activeSectionId` (stable enum/string id) not translated labels. `resolveActiveSection` returns id; mapping id->label done at render via i18n.
2. **Remove hardcoded label comparisons**: replace `"perfil"/"profile"` checks with id checks.
3. **Make translations reactive**: don't rely on module-loaded `translateStatic` for runtime identity; labels computed on demand with current locale.

### E) Normalize entities at boundary
1. **Create normalizers**: `normalizePostEntity(dto)`, `normalizeForumRef(dto)`, `normalizeUserRef(dto)` returning canonical shapes. Use everywhere.
2. **Eliminate heuristics**: replace `newsId??opinionId??id` and forum chains with normalizers. Handle opinion/news explicitly by type.
3. **Single place per entity**: move all id/handle/forum extraction to normalizers.

### F) Centralize routing knowledge
1. **Use ROUTE_PATHS everywhere**: replace hardcoded strings in AppRouter with builders; generate route config from paths.
2. **Single regex/source for post URLs**: extract post route pattern to one module used by builder+parser.
3. **Consolidate media matching**: single helper for `/photo/`/media segments (remove duplicate `includes`).
4. **Deprecate legacy `?media=`** behind adapter.

### G) Split god functions & deduplicate
1. **Decompose openPostDetail**: `prepareOrigin({activeSection,...})` -> `resolveCanonical(entityType,entityId,routeContext)` -> `buildTarget({canonical,origin,options})` -> `navigate(target,{state})`. Each pure/testable.
2. **Reuse disabled contract**: export `createDisabledPostNavigationResult` and use in BrowserRouteHost (remove duplicate).
3. **Extract usePostRouteBridge**: split into smaller hooks (URL parse, return path, scroll) if possible.

### H) Perf/structure cleanup
1. **Memoize contexts**: ensure all context values memoized with correct deps (done partially).
2. **Fix lazy in render**: move lazy to module scope.
3. **Layout route**: consider `BrowserRouteHost` as layout with `<Outlet />` to avoid remounts per route.
4. **Unify mechanisms**: prefer URL as source of truth for search/composer where possible; reduce duplicate state.
5. **Harden uiStore**: memoize setters, guard storage, split contexts if mixed concerns persist.

## Validation
- Unit: normalizers, origin resolution order, route builders/parsers, auth sync
- Integration: post open/close from different origins (home/profile/forums/trend), media navigation, login/refresh/logout, locale change
- Regression: existing tests (httpClient, post navigation, routing)

## Migration notes
Incremental: normalize at boundaries first, unify auth second, then routing centralization, then split large functions. Keep backward compatible where state shape changes (support old detailOrigin shape).


