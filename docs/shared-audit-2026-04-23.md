# Shared audit and responsibility reorganization (2026-04-23)

## Inventory (file-by-file)

| File | Action | Destination / Notes |
|---|---|---|
| `src/shared/routing/__tests__/helpers/reservedRouteScopes.test.js` | MOVE | `src/platform/next/routing/__tests__/helpers/reservedRouteScopes.test.js` |
| `src/shared/routing/__tests__/helpers/routeHelpers.test.js` | MOVE | `src/platform/next/routing/__tests__/helpers/routeHelpers.test.js` |
| `src/shared/routing/__tests__/next/feedMediaRouteUtils.test.js` | MOVE | `src/platform/next/routing/__tests__/next/feedMediaRouteUtils.test.js` |
| `src/shared/routing/__tests__/next/scopedRouteUtils.test.js` | MOVE | `src/platform/next/routing/__tests__/next/scopedRouteUtils.test.js` |
| `src/shared/routing/helpers/feedRouteHelpers.js` | MOVE | `src/platform/next/routing/helpers/feedRouteHelpers.js` |
| `src/shared/routing/helpers/navigationRegistry.js` | MOVE | `src/platform/next/routing/helpers/navigationRegistry.js` |
| `src/shared/routing/helpers/reservedRouteScopes.js` | MOVE | `src/platform/next/routing/helpers/reservedRouteScopes.js` |
| `src/shared/routing/helpers/routePaths.js` | MOVE | `src/platform/next/routing/helpers/routePaths.js` |
| `src/shared/routing/helpers/scopeContext.js` | MOVE | `src/platform/next/routing/helpers/scopeContext.js` |
| `src/shared/routing/helpers/viewRouteHelpers.js` | MOVE | `src/platform/next/routing/helpers/viewRouteHelpers.js` |
| `src/shared/routing/next/FeedEntityNextPage.jsx` | MOVE | `src/platform/next/routing/next/FeedEntityNextPage.jsx` |
| `src/shared/routing/next/FeedMediaNextPage.jsx` | MOVE | `src/platform/next/routing/next/FeedMediaNextPage.jsx` |
| `src/shared/routing/next/NextRouteHost.jsx` | MOVE | `src/platform/next/routing/next/NextRouteHost.jsx` |
| `src/shared/routing/next/ProfileNextPage.jsx` | MOVE | `src/platform/next/routing/next/ProfileNextPage.jsx` |
| `src/shared/routing/next/RoutePageShell.jsx` | MOVE | `src/platform/next/routing/next/RoutePageShell.jsx` |
| `src/shared/routing/next/feedMediaRouteUtils.js` | MOVE | `src/platform/next/routing/next/feedMediaRouteUtils.js` |
| `src/shared/routing/next/feedNavigationPaths.js` | MOVE | `src/platform/next/routing/next/feedNavigationPaths.js` |
| `src/shared/routing/next/profileRouteUtils.js` | MOVE | `src/platform/next/routing/next/profileRouteUtils.js` |
| `src/shared/routing/next/resolveServerRouteProps.js` | MOVE | `src/platform/next/routing/next/resolveServerRouteProps.js` |
| `src/shared/routing/next/scopedRouteUtils.js` | MOVE | `src/platform/next/routing/next/scopedRouteUtils.js` |
| `src/shared/routing/pages/ExplorePageRoute.jsx` | MOVE | `src/platform/next/routing/pages/ExplorePageRoute.jsx` |
| `src/shared/routing/pages/FollowingPageRoute.jsx` | MOVE | `src/platform/next/routing/pages/FollowingPageRoute.jsx` |
| `src/shared/routing/pages/ForumsPageRoute.jsx` | MOVE | `src/platform/next/routing/pages/ForumsPageRoute.jsx` |
| `src/shared/routing/pages/HistoryPageRoute.jsx` | MOVE | `src/platform/next/routing/pages/HistoryPageRoute.jsx` |
| `src/shared/routing/pages/HomePageRoute.jsx` | MOVE | `src/platform/next/routing/pages/HomePageRoute.jsx` |
| `src/shared/routing/pages/ListsPageRoute.jsx` | MOVE | `src/platform/next/routing/pages/ListsPageRoute.jsx` |
| `src/shared/routing/pages/LoginPageRoute.jsx` | MOVE | `src/platform/next/routing/pages/LoginPageRoute.jsx` |
| `src/shared/routing/pages/NotificationsPageRoute.jsx` | MOVE | `src/platform/next/routing/pages/NotificationsPageRoute.jsx` |
| `src/shared/routing/pages/SearchPageRoute.jsx` | MOVE | `src/platform/next/routing/pages/SearchPageRoute.jsx` |
| `src/shared/routing/pages/SettingsPageRoute.jsx` | MOVE | `src/platform/next/routing/pages/SettingsPageRoute.jsx` |
| `src/shared/routing/pages/TrendPageRoute.jsx` | MOVE | `src/platform/next/routing/pages/TrendPageRoute.jsx` |
| `src/shared/routing/state/PageViewStateScope.jsx` | MOVE | `src/platform/next/routing/state/PageViewStateScope.jsx` |
| `src/shared/routing/state/createDynamicScopedPageRoute.js` | MOVE | `src/platform/next/routing/state/createDynamicScopedPageRoute.js` |
| `src/shared/routing/state/createScopedPageRoute.js` | MOVE | `src/platform/next/routing/state/createScopedPageRoute.js` |
| `src/shared/navigation/__tests__/feedNavigationContract.crossView.test.js` | MOVE | `src/platform/next/navigation/__tests__/feedNavigationContract.crossView.test.js` |
| `src/shared/navigation/__tests__/nonMediaReturnPath.test.js` | MOVE | `src/platform/next/navigation/__tests__/nonMediaReturnPath.test.js` |
| `src/shared/navigation/authNavigationContract.js` | MOVE | `src/platform/next/navigation/authNavigationContract.js` |
| `src/shared/navigation/clientRouter.js` | MOVE | `src/platform/next/navigation/clientRouter.js` |
| `src/shared/navigation/feedDebug.js` | MOVE | `src/platform/next/navigation/feedDebug.js` |
| `src/shared/navigation/feedNavigationContract.js` | MOVE | `src/platform/next/navigation/feedNavigationContract.js` |
| `src/shared/navigation/feedRouteContext.js` | MOVE | `src/platform/next/navigation/feedRouteContext.js` |
| `src/shared/navigation/feedRouteState.js` | MOVE | `src/platform/next/navigation/feedRouteState.js` |
| `src/shared/navigation/feedSelection.js` | MOVE | `src/platform/next/navigation/feedSelection.js` |
| `src/shared/navigation/forumsTabs.js` | MOVE | `src/platform/next/navigation/forumsTabs.js` |
| `src/shared/navigation/homeFeedTabs.js` | MOVE | `src/platform/next/navigation/homeFeedTabs.js` |
| `src/shared/navigation/nextNavigationContract.js` | MOVE | `src/platform/next/navigation/nextNavigationContract.js` |
| `src/shared/navigation/nonMediaReturnPath.js` | MOVE | `src/platform/next/navigation/nonMediaReturnPath.js` |
| `src/shared/navigation/openFeedDetailIfAvailable.js` | MOVE | `src/platform/next/navigation/openFeedDetailIfAvailable.js` |
| `src/shared/navigation/routeText.js` | MOVE | `src/platform/next/navigation/routeText.js` |
| `src/shared/shell/resolveActiveSection.js` | MOVE | `src/platform/next/navigation/resolveActiveSection.js` |
| `src/shared/repositories/forum/content.js` | MOVE | `src/features/forums/repositories/forum/content.js` |
| `src/shared/repositories/forum/helpers.js` | MOVE | `src/features/forums/repositories/forum/helpers.js` |
| `src/shared/repositories/forum/homeFeed.js` | MOVE | `src/features/forums/repositories/forum/homeFeed.js` |
| `src/shared/repositories/forum/index.js` | MOVE | `src/features/forums/repositories/forum/index.js` |
| `src/shared/repositories/forum/mutations.js` | MOVE | `src/features/forums/repositories/forum/mutations.js` |
| `src/shared/repositories/forum/seed.js` | MOVE | `src/features/forums/repositories/forum/seed.js` |
| `src/shared/repositories/forum/selectors.js` | MOVE | `src/features/forums/repositories/forum/selectors.js` |
| `src/shared/repositories/followingRepository.js` | MOVE | `src/features/following/repositories/followingRepository.js` |
| `src/shared/repositories/historyRepository.js` | MOVE | `src/features/history/repositories/historyRepository.js` |
| `src/shared/repositories/listRepository.js` | MOVE | `src/features/lists/repositories/listRepository.js` |
| `src/shared/repositories/exploreRepository.js` | MOVE | `src/features/explore/repositories/exploreRepository.js` |
| `src/shared/repositories/searchRepository.js` | MOVE | `src/features/search/repositories/searchRepository.js` |
| `src/shared/repositories/notificationRepository.js` | MOVE | `src/features/notifications/repositories/notificationRepository.js` |
| `src/shared/config/env.js` | KEEP | Transversal/shared responsibility retained |
| `src/shared/constants/constants.js` | KEEP | Transversal/shared responsibility retained |
| `src/shared/contexts/AppShellContext.jsx` | KEEP | Transversal/shared responsibility retained |
| `src/shared/contexts/AppStateContext.jsx` | KEEP | Transversal/shared responsibility retained |
| `src/shared/contexts/ExploreSearchContext.jsx` | KEEP | Transversal/shared responsibility retained |
| `src/shared/contexts/FeedInteractionContext.jsx` | KEEP | Transversal/shared responsibility retained |
| `src/shared/contexts/FeedbackContext.jsx` | KEEP | Transversal/shared responsibility retained |
| `src/shared/contexts/I18nContext.jsx` | KEEP | Transversal/shared responsibility retained |
| `src/shared/contexts/MediaPlaybackContext.jsx` | KEEP | Transversal/shared responsibility retained |
| `src/shared/contexts/NewsItemActionsContext.jsx` | KEEP | Transversal/shared responsibility retained |
| `src/shared/contexts/NewsProfileContext.jsx` | KEEP | Transversal/shared responsibility retained |
| `src/shared/contexts/NewsThreadContext.jsx` | KEEP | Transversal/shared responsibility retained |
| `src/shared/contexts/OpinionProfileContext.jsx` | KEEP | Transversal/shared responsibility retained |
| `src/shared/contexts/ProfileNavigationContext.jsx` | KEEP | Transversal/shared responsibility retained |
| `src/shared/contexts/SidebarActionsContext.jsx` | KEEP | Transversal/shared responsibility retained |
| `src/shared/contexts/UserListsContext.jsx` | KEEP | Transversal/shared responsibility retained |
| `src/shared/contexts/ViewStateScopeContext.jsx` | KEEP | Transversal/shared responsibility retained |
| `src/shared/contexts/__tests__/NewsInteractionContext.test.jsx` | KEEP | Transversal/shared responsibility retained |
| `src/shared/contexts/__tests__/viewStateScope.helpers.test.js` | KEEP | Transversal/shared responsibility retained |
| `src/shared/contexts/createCascadingActionContext.js` | KEEP | Transversal/shared responsibility retained |
| `src/shared/contexts/createProfileOpenContext.js` | KEEP | Transversal/shared responsibility retained |
| `src/shared/contexts/viewStateScope.helpers.js` | KEEP | Transversal/shared responsibility retained |
| `src/shared/domain/__tests__/identityHydration.test.js` | KEEP | Transversal/shared responsibility retained |
| `src/shared/domain/__tests__/schemaGovernance.contract.test.js` | KEEP | Transversal/shared responsibility retained |
| `src/shared/domain/communityVoices.js` | KEEP | Transversal/shared responsibility retained |
| `src/shared/domain/explore/index.js` | KEEP | Transversal/shared responsibility retained |
| `src/shared/domain/explore/tabs.js` | KEEP | Transversal/shared responsibility retained |
| `src/shared/domain/explore/timelines.js` | KEEP | Transversal/shared responsibility retained |
| `src/shared/domain/explore/voiceProfiles.js` | KEEP | Transversal/shared responsibility retained |
| `src/shared/domain/feed/comments.js` | KEEP | Transversal/shared responsibility retained |
| `src/shared/domain/feed/news/attachments.js` | KEEP | Transversal/shared responsibility retained |
| `src/shared/domain/feed/news/comments.js` | KEEP | Transversal/shared responsibility retained |
| `src/shared/domain/feed/news/core.js` | KEEP | Transversal/shared responsibility retained |
| `src/shared/domain/feed/news/dataset.js` | KEEP | Transversal/shared responsibility retained |
| `src/shared/domain/feed/news/index.js` | KEEP | Transversal/shared responsibility retained |
| `src/shared/domain/feed/opinionComments.js` | KEEP | Transversal/shared responsibility retained |
| `src/shared/domain/feed/opinions/core.js` | KEEP | Transversal/shared responsibility retained |
| `src/shared/domain/feed/opinions/dataset.js` | KEEP | Transversal/shared responsibility retained |
| `src/shared/domain/feed/opinions/index.js` | KEEP | Transversal/shared responsibility retained |
| `src/shared/domain/feed/opinions/links.js` | KEEP | Transversal/shared responsibility retained |
| `src/shared/domain/feed/opinions/media.js` | KEEP | Transversal/shared responsibility retained |
| `src/shared/domain/following.js` | KEEP | Transversal/shared responsibility retained |
| `src/shared/domain/history.js` | KEEP | Transversal/shared responsibility retained |
| `src/shared/domain/hydration.js` | KEEP | Transversal/shared responsibility retained |
| `src/shared/domain/lists/featuredSources.js` | KEEP | Transversal/shared responsibility retained |
| `src/shared/domain/lists/index.js` | KEEP | Transversal/shared responsibility retained |
| `src/shared/domain/lists/overview.js` | KEEP | Transversal/shared responsibility retained |
| `src/shared/domain/notifications.js` | KEEP | Transversal/shared responsibility retained |
| `src/shared/domain/profiles/core.js` | KEEP | Transversal/shared responsibility retained |
| `src/shared/domain/profiles/dataset.js` | KEEP | Transversal/shared responsibility retained |
| `src/shared/domain/profiles/index.js` | KEEP | Transversal/shared responsibility retained |
| `src/shared/domain/profiles/recommendations.js` | KEEP | Transversal/shared responsibility retained |
| `src/shared/domain/profiles/timeline.js` | KEEP | Transversal/shared responsibility retained |
| `src/shared/domain/search.js` | KEEP | Transversal/shared responsibility retained |
| `src/shared/feature-data/opinionFormatting.js` | KEEP | Transversal/shared responsibility retained |
| `src/shared/hooks/__tests__/useFeedRouteBridge.integration.test.jsx` | KEEP | Transversal/shared responsibility retained |
| `src/shared/hooks/feedRouteScrollPolicy.js` | KEEP | Transversal/shared responsibility retained |
| `src/shared/hooks/useConfirmAction.js` | KEEP | Transversal/shared responsibility retained |
| `src/shared/hooks/useDetailSelection.js` | KEEP | Transversal/shared responsibility retained |
| `src/shared/hooks/useFeedRouteBridge.js` | KEEP | Transversal/shared responsibility retained |
| `src/shared/hooks/useModalState.js` | KEEP | Transversal/shared responsibility retained |
| `src/shared/hooks/usePersistOnUnmount.js` | KEEP | Transversal/shared responsibility retained |
| `src/shared/hooks/useProfileNavigation.js` | KEEP | Transversal/shared responsibility retained |
| `src/shared/hooks/useQueryHydration.js` | KEEP | Transversal/shared responsibility retained |
| `src/shared/hooks/useRememberState.js` | KEEP | Transversal/shared responsibility retained |
| `src/shared/hooks/useScrollRestore.js` | KEEP | Transversal/shared responsibility retained |
| `src/shared/hooks/useViewNavigationActions.js` | KEEP | Transversal/shared responsibility retained |
| `src/shared/i18n/locales/en.js` | KEEP | Transversal/shared responsibility retained |
| `src/shared/i18n/locales/es.js` | KEEP | Transversal/shared responsibility retained |
| `src/shared/i18n/locales/fr.js` | KEEP | Transversal/shared responsibility retained |
| `src/shared/i18n/resources.js` | KEEP | Transversal/shared responsibility retained |
| `src/shared/i18n/translateStatic.js` | KEEP | Transversal/shared responsibility retained |
| `src/shared/layout/AppLayout.module.css` | KEEP | Transversal/shared responsibility retained |
| `src/shared/layout/AppThreeColumnScreen.jsx` | KEEP | Transversal/shared responsibility retained |
| `src/shared/layout/AppThreeColumnScreen.module.css` | KEEP | Transversal/shared responsibility retained |
| `src/shared/layout/ThreeColumnLayout.module.css` | KEEP | Transversal/shared responsibility retained |
| `src/shared/layout/ThreeColumnScreenPolicy.md` | KEEP | Transversal/shared responsibility retained |
| `src/shared/providers/AppProviders.jsx` | KEEP | Transversal/shared responsibility retained |
| `src/shared/repositories/README.md` | KEEP | Transversal/shared responsibility retained |
| `src/shared/repositories/__tests__/feedEntityRepository.test.js` | KEEP | Transversal/shared responsibility retained |
| `src/shared/repositories/feedEntityRepository.js` | KEEP | Transversal/shared responsibility retained |
| `src/shared/repositories/news/hydration.js` | KEEP | Transversal/shared responsibility retained |
| `src/shared/repositories/news/normalizers.js` | KEEP | Transversal/shared responsibility retained |
| `src/shared/repositories/news/selectors.js` | KEEP | Transversal/shared responsibility retained |
| `src/shared/repositories/opinion/hydration.js` | KEEP | Transversal/shared responsibility retained |
| `src/shared/repositories/opinion/normalizers.js` | KEEP | Transversal/shared responsibility retained |
| `src/shared/repositories/opinion/selectors.js` | KEEP | Transversal/shared responsibility retained |
| `src/shared/repositories/profile/hydration.js` | KEEP | Transversal/shared responsibility retained |
| `src/shared/repositories/profile/normalizers.js` | KEEP | Transversal/shared responsibility retained |
| `src/shared/repositories/profile/selectors.js` | KEEP | Transversal/shared responsibility retained |
| `src/shared/repositories/utils/hydration.js` | KEEP | Transversal/shared responsibility retained |
| `src/shared/repositories/utils/normalizers.js` | KEEP | Transversal/shared responsibility retained |
| `src/shared/state/pageMemoryStore.js` | KEEP | Transversal/shared responsibility retained |
| `src/shared/state/uiStore.js` | KEEP | Transversal/shared responsibility retained |
| `src/shared/state/usePageMemory.js` | KEEP | Transversal/shared responsibility retained |
| `src/shared/styles/AvatarPresenceIndicator.module.css` | KEEP | Transversal/shared responsibility retained |
| `src/shared/styles/EntityEditorPatterns.module.css` | KEEP | Transversal/shared responsibility retained |
| `src/shared/styles/ModalEditor.module.css` | KEEP | Transversal/shared responsibility retained |
| `src/shared/styles/NewsOpinionHeaderBody.module.css` | KEEP | Transversal/shared responsibility retained |
| `src/shared/styles/PageScaffold.module.css` | KEEP | Transversal/shared responsibility retained |
| `src/shared/styles/TagList.module.css` | KEEP | Transversal/shared responsibility retained |
| `src/shared/styles/index.css` | KEEP | Transversal/shared responsibility retained |
| `src/shared/styles/themeSchema.css` | KEEP | Transversal/shared responsibility retained |
| `src/shared/utils/date.js` | KEEP | Transversal/shared responsibility retained |
| `src/shared/utils/debug/fontSizeDebug.js` | KEEP | Transversal/shared responsibility retained |
| `src/shared/utils/links.js` | KEEP | Transversal/shared responsibility retained |
| `src/shared/utils/listLocalization.js` | KEEP | Transversal/shared responsibility retained |
| `src/shared/utils/mediaValidation.js` | KEEP | Transversal/shared responsibility retained |
| `src/shared/utils/numbers.js` | KEEP | Transversal/shared responsibility retained |
| `src/shared/utils/polls.js` | KEEP | Transversal/shared responsibility retained |
| `src/shared/utils/reputation.js` | KEEP | Transversal/shared responsibility retained |
| `src/shared/utils/searchSuggestions.js` | KEEP | Transversal/shared responsibility retained |
| `src/shared/utils/trends.js` | KEEP | Transversal/shared responsibility retained |
| `src/shared/utils/useParallelAsideScroll.js` | KEEP | Transversal/shared responsibility retained |

## Structural smells handled
- Routing and navigation logic was removed from `shared/` and centralized under `src/platform/next/` to avoid framework coupling inside shared code.
- Feature repositories with concrete business ownership were moved out of `shared/` into `src/features/*/repositories/`.
- Path-only bridge modules were avoided; imports were updated to direct new ownership paths.

## Summary of applied structure
- `src/platform/next/navigation/*` for router and navigation contracts.
- `src/platform/next/routing/*` for Next route builders, pages, helpers and route state adapters.
- `src/features/{forums,following,history,lists,explore,search,notifications}/repositories/*` for feature-owned repository logic.
- `src/shared/*` now retains generic utilities, global contexts/providers, domain datasets, agnostic hooks/layout/styles/config/state.
