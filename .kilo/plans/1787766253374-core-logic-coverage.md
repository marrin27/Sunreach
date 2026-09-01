# Plan: Improve Test Coverage — Core Logic

## Goal
Increase test coverage by adding unit tests for core business logic, utilities, contracts, data sources, and repositories. These are the foundation layers with the least UI dependencies and highest ROI for test coverage.

## Priority Order

### Tier 1 — Pure Utilities (no dependencies, highest ROI)

| File | What to test | Complexity |
|------|-------------|------------|
| `src/utils/text.js` | `getInitials`, string normalization, handle stripping | Low |
| `src/utils/numbers.js` | Number formatting, stat abbreviations, boundary values | Low |
| `src/utils/date.js` | Date formatting, relative time, timezone handling | Low |
| `src/utils/mediaValidation.js` | URL validation, file type checks, dimension validation | Low |

### Tier 2 — Contracts & Data Sources (pure data transforms)

| File | What to test | Complexity |
|------|-------------|------------|
| `src/contracts/normalizers.js` | `normalizeUserShape`, `normalizeNewsShape`, `normalizeListShape`, `normalizeForumShape` | Medium |
| `src/contracts/dateContract.js` | Date contract validation and formatting | Low |
| `src/contracts/hydration.js` | Data hydration from API shapes to UI shapes | Medium |
| `src/dataSource/collectionUtils.js` | `toArray`, collection helpers | Low |
| `src/dataSource/feedStatsFields.js` | Stats field definitions and mappings | Low |
| `src/dataSource/canonicalUsers.js` | `normalizeCanonicalHandle`, `stripBackendUserFields`, `getUserIdentity` | Medium |
| `src/dataSource/canonicalFeeds.js` | Feed canonicalization, `adaptCanonicalFeedToMockNews` | Medium |
| `src/dataSource/canonicalLists.js` | `listCanonicalLists`, list item grouping | Medium |
| `src/dataSource/canonicalTrends.js` | Trend canonicalization | Low |
| `src/dataSource/canonicalNotifications.js` | Notification canonicalization | Low |
| `src/dataSource/canonicalFollows.js` | Follow relationship canonicalization | Low |

### Tier 3 — Application Core (routing, navigation logic)

| File | What to test | Complexity |
|------|-------------|------------|
| `src/application/routing/textTokens.js` | `buildRouteTextToken`, `parseRouteTextToken`, `buildRouteQueryString` | Medium |
| `src/application/routing/query.js` | Query string parsing, `appendReturnToQuery`, `resolveSafeReturnPath` | Medium |
| `src/application/routing/clientNavigation.js` | Navigation helpers, path building | Medium |
| `src/application/navigation/scopes.js` | `normalizeForumScope`, `normalizeHandleScope` | Medium |
| `src/application/navigation/sections.js` | Section registry, navigation IDs | Low |
| `src/application/navigation/originViewPaths.js` | Origin path resolution | Medium |

### Tier 4 — Feature Repositories (mock-backed, no real API)

| File | What to test | Complexity |
|------|-------------|------------|
| `src/features/user/repositories/selectors.js` | User lookup by handle/id, profile resolution | Medium |
| `src/features/user/repositories/normalizers.js` | User shape normalization | Medium |
| `src/features/user/repositories/hydration.js` | `hydrateUserEntry`, profile hydration | Medium |
| `src/features/user/repositories/currentUser.js` | Current user state, session management | Medium |
| `src/features/user/repositories/user.recommendations.js` | Recommendation algorithms | Medium |
| `src/features/user/repositories/user.timeline.js` | Timeline assembly | Medium |
| `src/features/search/repositories/search.repository.js` | Search query building, result filtering | Medium |
| `src/features/search/model/searchSuggestions.js` | Suggestion generation | Medium |
| `src/features/lists/repositories/lists.repository.js` | List CRUD, member management | Medium |
| `src/features/lists/repositories/addNewsToList.repository.js` | Add news to list flow | Medium |
| `src/features/notifications/repositories/notification.repository.js` | Notification filtering, grouping | Medium |

### Tier 5 — Feed Entities & Model

| File | What to test | Complexity |
|------|-------------|------------|
| `src/features/feeds/entities/news/normalizers.js` | News entity normalization from API | Medium |
| `src/features/feeds/entities/news/selectors.js` | News selectors, derived state | Medium |
| `src/features/feeds/entities/news/reputationStatus.js` | Reputation calculation logic | Medium |
| `src/features/feeds/entities/news/hydration.js` | News hydration from raw data | Medium |
| `src/features/feeds/entities/opinion/normalizers.js` | Opinion entity normalization | Medium |
| `src/features/feeds/entities/opinion/selectors.js` | Opinion selectors | Medium |
| `src/features/feeds/entities/opinion/opinionIntegrityStatus.js` | Integrity scoring | Medium |
| `src/features/feeds/entities/reputationSeverity.js` | Severity classification | Low |
| `src/features/feeds/model/feedRouteParams.js` | `getFeedRouteParts`, `normalizeFeedType`, `normalizeRouteScope` | Medium |
| `src/features/feeds/model/feed.schema.js` | Feed schema validation | Low |

## Test Patterns to Follow

### For pure functions (utils, contracts, normalizers):
```js
describe("normalizeUserShape", () => {
  it("strips @ prefix from handle", () => { ... });
  it("returns null for invalid input", () => { ... });
  it("fills missing optional fields with defaults", () => { ... });
});
```

### For mock-backed repositories:
```js
describe("user selectors", () => {
  it("resolves user by handle", () => { ... });
  it("returns null for unknown handle", () => { ... });
  it("hydrates profile with canonical data", () => { ... });
});
```

### For routing/navigation:
```js
describe("buildRouteTextToken", () => {
  it("encodes spaces as +", () => { ... });
  it("lowercases when option set", () => { ... });
  it("handles diacritics normalization", () => { ... });
});
```

## Files to Create

```
src/utils/__tests__/text.test.js
src/utils/__tests__/numbers.test.js
src/utils/__tests__/date.test.js
src/utils/__tests__/mediaValidation.test.js
src/contracts/__tests__/normalizers.test.js
src/contracts/__tests__/dateContract.test.js
src/contracts/__tests__/hydration.test.js
src/dataSource/__tests__/collectionUtils.test.js
src/dataSource/__tests__/feedStatsFields.test.js
src/dataSource/__tests__/canonicalUsers.test.js
src/dataSource/__tests__/canonicalFeeds.test.js
src/dataSource/__tests__/canonicalLists.test.js
src/dataSource/__tests__/canonicalTrends.test.js
src/dataSource/__tests__/canonicalNotifications.test.js
src/dataSource/__tests__/canonicalFollows.test.js
src/application/routing/__tests__/textTokens.test.js
src/application/routing/__tests__/query.test.js
src/application/routing/__tests__/clientNavigation.test.js
src/application/navigation/__tests__/scopes.test.js
src/application/navigation/__tests__/sections.test.js
src/application/navigation/__tests__/originViewPaths.test.js
src/features/user/repositories/__tests__/selectors.test.js
src/features/user/repositories/__tests__/normalizers.test.js
src/features/user/repositories/__tests__/hydration.test.js
src/features/user/repositories/__tests__/currentUser.test.js
src/features/user/repositories/__tests__/user.recommendations.test.js
src/features/user/repositories/__tests__/user.timeline.test.js
src/features/search/repositories/__tests__/search.repository.test.js
src/features/search/model/__tests__/searchSuggestions.test.js
src/features/lists/repositories/__tests__/lists.repository.test.js
src/features/lists/repositories/__tests__/addNewsToList.repository.test.js
src/features/notifications/repositories/__tests__/notification.repository.test.js
src/features/feeds/entities/news/__tests__/normalizers.test.js
src/features/feeds/entities/news/__tests__/selectors.test.js
src/features/feeds/entities/news/__tests__/reputationStatus.test.js
src/features/feeds/entities/news/__tests__/hydration.test.js
src/features/feeds/entities/opinion/__tests__/normalizers.test.js
src/features/feeds/entities/opinion/__tests__/selectors.test.js
src/features/feeds/entities/opinion/__tests__/opinionIntegrityStatus.test.js
src/features/feeds/entities/__tests__/reputationSeverity.test.js
src/features/feeds/model/__tests__/feedRouteParams.test.js
src/features/feeds/model/__tests__/feed.schema.test.js
```

## Validation

After implementation:
1. Run `npx jest --runInBand` — all 322 existing tests must still pass
2. Run `npx jest --coverage` — verify coverage increase in targeted files
3. New tests must not require complex React rendering (keep them as unit tests)

## Out of Scope (for this plan)

- React component tests (require rendering, more complex setup)
- Integration/E2E tests
- i18n locale tests (already 100% coverage)
- CSS/module tests
