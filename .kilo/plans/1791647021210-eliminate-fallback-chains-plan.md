# Plan: Eliminate Obsolete Secondary Paths / Fallback Chains

## Executive Summary

This codebase contains extensive **fallback chains** (secondary paths) across multiple domains. These are patterns where a primary operation has multiple fallback strategies that activate on failure, creating:
- **Redundant computation** (same work attempted multiple ways)
- **Unclear ownership** (which path is "primary"?)
- **Debugging difficulty** (hard to trace which path succeeded)
- **Performance overhead** (unnecessary iterations/lookups)
- **Maintenance burden** (changes must synchronize across fallback layers)

## Identified Fallback Chain Categories

### 1. Post Entity Resolution (HIGH PRIORITY)
**Files:** `src/features/posts/repositories/postEntity.repository.js`, `src/features/posts/repositories/postDocument.repository.mock.js`

**Current Chain:**
```
resolvePostEntity(type, id)
  → findPostByIdOrPublicId(type, id)          // Unified post documents
  → findForumNewsById(id, options) ??          // Forum-scoped news
      findNewsById(id)                         // Canonical news (4 sources)
        → List-contained news (fallback)       // Lists searched last
  → getOpinionById(id) ??                      // Global opinions
      findForumOpinionGroupById(id, options)   // Forum opinions
```

**Issues:**
- 4+ lookup sources for news, 2+ for opinions
- Lists searched as "fallback" but may contain duplicates
- Forum scope resolution has 5-candidate fallback chain in `resolveScopeForumId`
- No single source of truth - same entity resolvable via multiple paths

### 2. Route/Path Building (HIGH PRIORITY)
**Files:** `src/application/navigation/bridges/post/postRouteService.js`, `src/application/navigation/bridges/scope/scopedRouteUtils.js`

**Current Chains:**

**`buildDetailPath`:**
```
1. Explicit routeContext → buildCanonicalScopedEntityPath
2. buildUnifiedEntityPath(entity)              // From entity metadata
3. deriveScope(entity) → buildCanonicalScopedEntityPath
```

**`buildMediaPath`:**
```
1. basePath provided → buildMediaPathFromDetailPath
2. buildUnifiedMediaPath(entity)
3. deriveScope → buildCanonicalScopedMediaPath
```

**`deriveScope`:**
```
1. Explicit routeContext (normalizeExplicitScope)
2. entity.forumOnly === true + forum
3. handle (resolveEntityHandle - validates against profiles)
4. forum (resolveEntityForum - 6-candidate chain)
5. null
```

**`normalizeEntityForumScope` (scopedRouteUtils.js):**
```
normalizeForumScope(entity.forumId) ??
normalizeForumScope(entity.forum.id) ??
normalizeForumScope(entity.forumName) ??
normalizeForumScope(entity.forumTitle) ??
normalizeForumScope(entity.forum.routeId) ??
null
```

**`buildScopedDetailBackPath`:**
```
1. buildScopedEntityDetailPath (scoped)
2. PostRouteService.buildDetailPath (non-scoped fallback)
```

### 3. Forum Scope Resolution (MEDIUM PRIORITY)
**Files:** `src/application/navigation/scopes.js`

**Current Chain:**
```
normalizeForumScope(value)
  → resolveForumFromCandidate(value)
      → Tries: raw, normalized text, slugified
      → getForumByRouteOrId for each
  → buildForumSlug(normalizedText)
```

### 4. API/HTTP Client Fallbacks (MEDIUM PRIORITY)
**Files:** `src/api/httpClient.js`

**Patterns:**
- `parseJson(response).catch(() => null)` - silent failure, returns null
- 401 auto-retry with token refresh (implicit fallback)
- `bootstrapClientAuthSession` catches all errors → returns `false`

### 5. Auth/Session Return Path Resolution (LOW PRIORITY)
**Files:** `src/application/auth/authSession.js`

**Chain:**
```
resolveAuthFromPath
  1. Query param `from`
  2. Router state `stateFrom`
  3. Fallback path (home)
```

### 6. User Resolution (LOW PRIORITY)
**Files:** `src/features/user/repositories/selectors.js`

**Pattern:**
```
getUserByHandle(handle, fallbackUser)
  → Registered user (canonical)
  → Fallback user with provided fields
  → Null for invalid handles
```

### 7. Media Normalization (LOW PRIORITY)
**Files:** `src/components/posts/postPage/media/normalizeMediaItem.js`

**Multiple fallback chains for:**
- URL: `url ?? previewUrl ?? src ?? poster ?? ""`
- ID: `candidate.id ?? idFallback`
- Alt text: `candidate.alt ?? defaultAlt`
- Poster: `candidate.poster ?? candidate.thumbnail ?? candidate.previewUrl ?? null`

---

## Proposed Elimination Strategy

### Phase 1: Post Entity Resolution - Single Source of Truth

**Goal:** Consolidate to ONE lookup path per entity type with explicit scope parameter.

**Changes:**

1. **Create `PostEntityResolver` class** with explicit methods:
   ```javascript
   // Primary - scoped lookup (used by routed views)
   resolver.resolveScoped(type, id, { scopeContext })
   
   // Primary - global lookup (used by search, notifications)
   resolver.resolveGlobal(type, id)
   
   // Primary - by route params (used by direct URL access)
   resolver.resolveByRoute({ scope, ownerSlug, postType, publicId })
   ```

2. **Remove fallback chains:**
   - `findNewsById`: Remove list fallback (lists are separate domain)
   - `findForumNewsById`: Require explicit `scopeContext`, no all-forums fallback
   - `resolvePostEntity`: Replace with explicit resolver methods

3. **Data model:** Ensure each post document has `container: { type: 'user'|'forum', id }` for O(1) scoped lookup

### Phase 2: Route/Path Building - Single Strategy

**Goal:** One way to build each path type, no fallback trials.

**Changes:**

1. **`buildDetailPath`:** Require explicit `routeContext` OR complete entity with `container` info
   ```javascript
   // Single path - either routeContext OR entity with container
   buildDetailPath({ entityType, entityId, routeContext, entity })
   // If entity has container, derive scope from it. No trial-and-error.
   ```

2. **`buildMediaPath`:** Require `basePath` OR complete entity
   - Remove `buildUnifiedMediaPath` and `buildCanonicalScopedMediaPath`
   - Media paths always extend from detail path

3. **`deriveScope`:** Remove fallback chain
   - Input: explicit `routeContext` OR entity with `container`
   - Output: deterministic scope, no guessing

4. **`normalizeEntityForumScope`:** Single property lookup
   - Entity must have `forumId` or `forum.id` - no 6-candidate chain

5. **`buildScopedDetailBackPath`:** Remove non-scoped fallback
   - Scoped routes always return to scoped list view

### Phase 3: Forum Scope Resolution - Direct Lookup

**Goal:** Forum resolution by ID only, no text-based guessing.

**Changes:**
- `normalizeForumScope`: Accept ONLY forum ID or routeSlug
- Remove `resolveForumFromCandidate` text-based resolution
- Callers must pass canonical forum ID from route params

### Phase 4: API Client - Explicit Error Handling

**Goal:** No silent fallbacks, explicit error propagation.

**Changes:**
- `parseJson`: Throw on non-JSON, don't return null
- Remove 401 auto-retry (handle at call site with explicit refresh)
- `bootstrapClientAuthSession`: Throw errors, let callers decide fallback

### Phase 5: Auth Return Path - Explicit Priority

**Goal:** Document and enforce single resolution order.

**Changes:**
- `resolveAuthFromPath`: Keep current order but make it a documented contract
- No code changes needed if behavior is intentional

### Phase 6: User Resolution - Explicit Fallback

**Goal:** Make fallback explicit and intentional.

**Changes:**
- `getUserByHandle`: Rename to `resolveUserByHandle(handle, { allowFallback: false })`
- Default `allowFallback: false` - callers must opt-in to fallback

### Phase 7: Media Normalization - Required Fields

**Goal:** Require complete media objects, no guessing.

**Changes:**
- `normalizeMediaItem`: Require `url` and `id` on input
- Remove fallback chains, validate input upfront

---

## Migration Plan

### Step 1: Add New Primary APIs (Non-breaking)
- Create new resolver classes alongside existing functions
- Add JSDoc `@deprecated` to fallback-heavy functions
- Write tests for new primary APIs

### Step 2: Migrate Callers (One domain at a time)
1. Post detail routes (PostEntityRoute, PostEntityBrowserPage)
2. Post adapters (Home, Profile, Lists, Forums, History, Search, Trends)
3. Navigation contracts (postNavigationContract)
4. Forum connectors

### Step 3: Remove Old Fallback Code
- Delete `findNewsById`, `findForumNewsById`, `findForumOpinionGroupById`
- Delete fallback branches in `buildDetailPath`, `buildMediaPath`, `deriveScope`
- Delete `normalizeEntityForumScope` multi-candidate chain
- Delete `buildScopedDetailBackPath` non-scoped fallback

### Step 4: Update Tests
- Update tests to use new primary APIs
- Remove tests for fallback behaviors
- Add tests for error cases (should throw, not fallback)

---

## Validation Criteria

| Check | Method |
|-------|--------|
| No `??` chains > 2 levels in resolution paths | `grep -r "\?\?.*\?\?"` |
| No `.catch(() => null)` in data fetching | `grep -r "\.catch(() => null)"` |
| No `try/catch` that only sets fallback data | Code review |
| Each entity type has ONE resolver entry point | Architecture review |
| Route building has single strategy per path type | Code review |
| All tests pass | `npm test` |
| Build succeeds | `npm run build` |

---

## Risks & Mitigations

| Risk | Mitigation |
|------|------------|
| Breaking existing callers | Phase 1 adds new APIs, Phase 2 migrates incrementally |
| Lost functionality (e.g., direct URL access) | `resolveByRoute` handles direct URL case explicitly |
| Forum-only posts lose scope | `container.type === 'forum'` in post document preserves scope |
| Performance regression | New APIs use direct Map lookups (O(1)) vs array iteration |

---

## Open Questions

1. **List fallback in `findNewsById`**: Is it intentional that lists can "override" canonical news? Or should lists be strictly separate?
   - *Recommendation:* Remove list fallback. Lists reference news by ID - resolve via canonical source.

2. **All-forums fallback in `findForumNewsById`**: When no scope context, should direct URLs search all forums?
   - *Recommendation:* Require scope context. Direct URLs come through `resolveByRoute` which has scope from URL.

3. **`normalizeForumScope` text guessing**: Used by legacy URLs? Can we require routeSlug only?
   - *Recommendation:* Require routeSlug. Route params already provide it.

4. **401 auto-retry in httpClient**: Is this expected UX (silent refresh) or should UI handle auth expiry?
   - *Recommendation:* Keep silent refresh but make it explicit in `request()` config, not hidden fallback.

5. **Media normalization fallbacks**: Are these handling legacy data shapes?
   - *Recommendation:* Fix data at source (normalize on ingest), not at render time.

---

## Next Steps

1. **Confirm scope** with stakeholder: Which domains are in scope? (Post entity, routing, all?)
2. **Prioritize Phase 1 & 2** as they affect core navigation and data loading
3. **Create implementation tickets** per phase with clear acceptance criteria
4. **Assign owners** for each domain migration