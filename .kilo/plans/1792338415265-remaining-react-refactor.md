# Remaining React Refactoring Plan (extended)

## Context
Phases 1-2 complete. Shared ExploreDataProvider adopted. useResolvedProfileNavigation hook created with optional `transform(item, resolvedUser)` for per-site payload shaping.

## Remaining Work

1. Extend hook (done in plan): add `transform` param.
2. Adopt in each navigation hook:
   - Explore.page: use for aside (done).
   - SearchResults: use for aside (done).
   - TrendDetail: handleProfileOpen already useProfileNavigation; if handle resolution needed, adopt.
   - Home: replace handleOpenFeaturedSourceProfile with useResolvedProfileNavigation transform preserving userId merge.
   - Following: replace handleOpenProfile transform with id/displayName/handle payload.
   - Notifications: replace handleOpenProfile with transform producing {id,displayName,handle} + originUserHandle; keep snapshot/markRemembered.
   - Profile: no resolution (passes through); keep useProfileNavigation.
   - Lists/Forums/History: adopt where getUserByHandle(item.handle,item) pattern exists.
3. window.location.assign: SignUpRoute/ExploreRoute fallback intentional; usePostDetailController replace with navigate if available else keep.
4. Memoize post behavior contracts: verify all controllers.
5. Split god hooks: defer unless >250 lines.

## Validation
npm run lint; npm test -- Explore/Home/Notifications.