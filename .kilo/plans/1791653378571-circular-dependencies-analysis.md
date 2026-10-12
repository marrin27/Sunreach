# Circular Dependencies and Workarounds Analysis

## Executive Summary

This document identifies circular dependencies and technical workarounds ("parches") in the codebase, focusing on patterns similar to the `useHomeNavigationState`/`useHomeInteractions` case where `initialSelectedNewsId` was used to break cycles.

---

## 1. Critical Circular Dependency: Post Entity Resolver ↔ Notifications

### Problem
```
postEntityResolver.js 
  → (dynamic import) notification.repository 
  → buildMockNews from posts/entities/news/selectors 
  → listPostDocuments from postDocument.repository.mock
  → (transitive) postEntityResolver.js
```

### Current Workarounds
- **Dynamic imports** in `postEntityResolver.js:11` and `postEntity.repository.legacy.js:33`:
  ```js
  const { getNotificationNews } = await import("@/features/notifications/repositories/notification.repository");
  ```
- **Exclusion from synchronous API**: `getCanonicalNewsEntities()` in legacy file explicitly excludes notification news with comment: "Notification news excluded to avoid circular dependency"

### Impact
- Runtime-only resolution (breaks static analysis)
- Legacy file maintained solely for backward compatibility
- Tests require complex mocking with `jest.requireActual`

### Refactoring Plan
1. **Extract shared news source**: Create a neutral `news-factory.js` or `news-source.js` that both `postEntityResolver` and `notifications` can import without creating a cycle
2. **Invert dependency**: Have `notifications` depend on a minimal news interface rather than the full `buildMockNews`
3. **Remove legacy file**: Once new resolver is stable, delete `postEntity.repository.legacy.js`

---

## 2. Test Mock Workarounds Using `jest.requireActual`

### Problem
Tests partially mock modules while preserving other exports, indicating tight coupling that prevents clean isolation.

### Affected Files
| Test File | Mocked Module | Workaround |
|-----------|---------------|------------|
| `postNavigationContract.crossView.test.js` | `postEntity.repository`, `selectors` | `jest.requireActual` + partial mock |
| `SearchResults.page.test.jsx` | `search.repository`, `explore.repository`, `searchResults.selectors` | `jest.requireActual` + partial mock |
| `postEntityRepository.test.js` | `postDocument.repository.mock` | `jest.requireActual` + partial mock |
| `postDetailStylePropagation.test.jsx` | `PostDetailContentComposer` | `jest.requireActual` + partial mock |

### Root Cause
- Modules export too many coupled functions
- No clear interface boundaries between repositories and consumers
- Test setup requires real implementations for some functions

### Refactoring Plan
1. **Define explicit interfaces**: Split repositories into interface + implementation
2. **Use dependency injection**: Pass implementations as parameters in controllers
3. **Simplify test mocks**: With clear interfaces, full mocks become trivial

---

## 3. Context Providers as Dependency Breakers (Architectural Pattern)

### Pattern Observed
Multiple React contexts are used to avoid direct imports between components:

| Context | Purpose | Consumers |
|---------|---------|-----------|
| `AppShellContext` | Global navigation handlers | All route controllers |
| `ViewStateScopeContext` | View memory (scroll, tabs, selections) | Route adapters, controllers |
| `PostInteractionContext` | Post detail/media open/close | Post cards, detail routes, list views |

### Current State (Home Example)
```
useHomeController
  ├─ useHomeNavigationState (receives callbacks from AppShell)
  └─ useHomeInteractions (receives openPostDetail from PostInteractionContext)
```

The `selectedNewsId` parameter was previously passed to `useHomeNavigationState` to avoid a cycle where navigation needed detail state and detail needed navigation. This was resolved by:
- Removing `selectedNewsId` from `useHomeNavigationState` params
- Using `PostInteractionContext` for detail opens
- Composing both in `useHomeController`

### Similar Patterns to Review
- **Profile**: `useProfileController` composes `useProfileViewNavigation` + `useProfileDetailActions` + `useProfileDerivedData`
- **Forums**: `useForumsController` with similar composition
- **History**: `useHistoryController` with `initialSelectedNewsId` from route

### Risk
- Context providers create implicit dependencies
- Testing requires full provider trees
- Debugging is harder (React DevTools context inspection)

---

## 4. Initial State Parameters Pattern

### Pattern
Route adapters parse query/route params and pass initial state as props to avoid components importing from routing:

```js
// HistoryRoute.jsx
function parseHistoryRouteState(pathname) {
  return {
    initialSelectedNewsId: params.get("newsId") ?? null,
    initialConversationMode: params.get("conversation") ?? null,
    initialSelectedCommentId: params.get("commentId") ?? null,
  };
}

// Passed to ScopedViewRoute → HistoryPage → useHistoryController
```

### Locations Using This Pattern
| Route | Initial Params | Consumer |
|-------|---------------|----------|
| `HistoryRoute` | `initialSelectedNewsId`, `initialConversationMode`, `initialSelectedCommentId` | `useHistoryController` |
| `ProfileRoute` | `initialActiveTab` | `useProfileController` |
| `ForumsRoute` | `initialActiveTab` | `useForumsController` |
| `ScopedProfileRouteConnector` | `initialActiveTab` | `ProfileViewRouteStandalone` |
| `Home.page` | `initialScrollTop`, `initialActivePostTab` | `useHomeController` |

### Assessment
This is a **healthy pattern** - it keeps routing concerns out of UI components. No refactoring needed, but should be documented as the standard approach.

---

## 5. Cross-Feature Repository Imports

### Dependency Graph
```
posts → forums, lists, history, user
lists → posts (buildMockNews), user
forums → user
history → user
notifications → posts (buildMockNews), user
```

### Cycles
- **posts ↔ notifications** (via `buildMockNews`)
- **posts → lists** (via `buildMockNews`), **lists → posts** (via `addNewsToList.repository`)

### Current Mitigation
- User is a leaf (no feature imports)
- Dynamic imports for notifications
- `lists` imports `buildMockNews` but not vice versa directly

---

## 6. Lazy/Dynamic Imports Used for Cycle Breaking

### Locations
| File | Dynamic Import | Reason |
|------|----------------|--------|
| `postEntityResolver.js:11` | `notification.repository` | Break posts↔notifications cycle |
| `postEntity.repository.legacy.js:33` | `notification.repository` | Same |
| `BrowserRouteHost.jsx:140` | `postNavigationContract` | Code splitting + avoid cycle? |
| `AuthSessionRouter.jsx:31` | `AppRouter` | Code splitting |

### Assessment
The first two are genuine cycle breakers. The others are primarily code-splitting.

---

## 7. Recommended Refactoring Priority

### Phase 1: Break Posts↔Notifications Cycle (High Impact)
1. Create `src/features/posts/repositories/news-source.js` with:
   - `getNewsPool()` - returns all news for global resolution
   - `getNewsById(id)` - single news lookup
2. Update `notifications/repository` to import from `news-source.js`
3. Update `postEntityResolver` to use `news-source.js` (already does via `listPostDocuments`)
4. Remove dynamic imports and legacy workarounds

### Phase 2: Define Repository Interfaces (Medium Impact)
1. Create `src/features/posts/repositories/interfaces.js` with TypeScript-style JSDoc interfaces
2. Update controllers to accept repository implementations as parameters
3. Simplify test mocks to implement interfaces directly

### Phase 3: Standardize Initial State Pattern (Low Impact, Documentation)
1. Document the `initialSelectedNewsId` / `initialActiveTab` pattern
2. Add ESLint rule or convention for route adapters
3. Ensure all new routes follow this pattern

### Phase 4: Clean Up Legacy Code (Cleanup)
1. Remove `postEntity.repository.legacy.js` after Phase 1
2. Remove `jest.requireActual` workarounds in tests after Phase 2
3. Remove unused exports from repositories

---

## 8. Validation Plan

### For Phase 1
- [ ] Build passes without dynamic imports in `postEntityResolver`
- [ ] All existing tests pass
- [ ] Notifications still resolve news correctly
- [ ] No circular dependency warnings from bundler

### For Phase 2
- [ ] Test mocks reduced to <10 lines each
- [ ] No `jest.requireActual` in test files
- [ ] Controllers accept repository params (dependency injection)

### For Phase 3
- [ ] All route adapters follow `parseXRouteState` → `ScopedViewRoute` pattern
- [ ] Documentation in `AGENTS.md` or `CONTRIBUTING.md`

### For Phase 4
- [ ] Legacy file deleted
- [ ] Bundle size unchanged or reduced
- [ ] No dead code

---

## Open Questions

1. **Should `buildMockNews` move to a shared `news-source.js`?** Or should notifications have its own news factory?
2. **Is the Context pattern (AppShell, ViewStateScope, PostInteraction) working well, or should we move to explicit prop drilling for critical paths?**
3. **Are there other cycles not yet discovered?** (e.g., in `lists` ↔ `posts`)

---

## Files to Modify (Phase 1)

### New Files
- `src/features/posts/repositories/news-source.js`

### Modified Files
- `src/features/posts/repositories/postEntityResolver.js` (remove dynamic import)
- `src/features/notifications/repositories/notification.repository.js` (import from news-source)
- `src/features/posts/repositories/postEntity.repository.legacy.js` (mark for deletion)

### Test Files to Simplify
- `src/features/posts/repositories/__tests__/postEntityRepository.test.js`
- `src/application/navigation/bridges/post/__tests__/postNavigationContract.crossView.test.js`