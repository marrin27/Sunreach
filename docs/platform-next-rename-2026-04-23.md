# Platform Next rename report (2026-04-23)

## 1) Archivos movidos de `src/app` a `src/platform/next`

- `src/app/next/navigation/__tests__/feedNavigationContract.crossView.test.js` -> `src/platform/next/navigation/__tests__/feedNavigationContract.crossView.test.js`
- `src/app/next/navigation/__tests__/nonMediaReturnPath.test.js` -> `src/platform/next/navigation/__tests__/nonMediaReturnPath.test.js`
- `src/app/next/navigation/authNavigationContract.js` -> `src/platform/next/navigation/authNavigationContract.js`
- `src/app/next/navigation/clientRouter.js` -> `src/platform/next/navigation/clientRouter.js`
- `src/app/next/navigation/feedDebug.js` -> `src/platform/next/navigation/feedDebug.js`
- `src/app/next/navigation/feedNavigationContract.js` -> `src/platform/next/navigation/feedNavigationContract.js`
- `src/app/next/navigation/feedRouteContext.js` -> `src/platform/next/navigation/feedRouteContext.js`
- `src/app/next/navigation/feedRouteState.js` -> `src/platform/next/navigation/feedRouteState.js`
- `src/app/next/navigation/feedSelection.js` -> `src/platform/next/navigation/feedSelection.js`
- `src/app/next/navigation/forumsTabs.js` -> `src/platform/next/navigation/forumsTabs.js`
- `src/app/next/navigation/homeFeedTabs.js` -> `src/platform/next/navigation/homeFeedTabs.js`
- `src/app/next/navigation/nextNavigationContract.js` -> `src/platform/next/navigation/nextNavigationContract.js`
- `src/app/next/navigation/nonMediaReturnPath.js` -> `src/platform/next/navigation/nonMediaReturnPath.js`
- `src/app/next/navigation/openFeedDetailIfAvailable.js` -> `src/platform/next/navigation/openFeedDetailIfAvailable.js`
- `src/app/next/navigation/resolveActiveSection.js` -> `src/platform/next/navigation/resolveActiveSection.js`
- `src/app/next/navigation/routeText.js` -> `src/platform/next/navigation/routeText.js`
- `src/app/next/routing/__tests__/helpers/reservedRouteScopes.test.js` -> `src/platform/next/routing/__tests__/helpers/reservedRouteScopes.test.js`
- `src/app/next/routing/__tests__/helpers/routeHelpers.test.js` -> `src/platform/next/routing/__tests__/helpers/routeHelpers.test.js`
- `src/app/next/routing/__tests__/next/feedMediaRouteUtils.test.js` -> `src/platform/next/routing/__tests__/next/feedMediaRouteUtils.test.js`
- `src/app/next/routing/__tests__/next/scopedRouteUtils.test.js` -> `src/platform/next/routing/__tests__/next/scopedRouteUtils.test.js`
- `src/app/next/routing/helpers/feedRouteHelpers.js` -> `src/platform/next/routing/helpers/feedRouteHelpers.js`
- `src/app/next/routing/helpers/navigationRegistry.js` -> `src/platform/next/routing/helpers/navigationRegistry.js`
- `src/app/next/routing/helpers/reservedRouteScopes.js` -> `src/platform/next/routing/helpers/reservedRouteScopes.js`
- `src/app/next/routing/helpers/routePaths.js` -> `src/platform/next/routing/helpers/routePaths.js`
- `src/app/next/routing/helpers/scopeContext.js` -> `src/platform/next/routing/helpers/scopeContext.js`
- `src/app/next/routing/helpers/viewRouteHelpers.js` -> `src/platform/next/routing/helpers/viewRouteHelpers.js`
- `src/app/next/routing/next/FeedEntityNextPage.jsx` -> `src/platform/next/routing/next/FeedEntityNextPage.jsx`
- `src/app/next/routing/next/FeedMediaNextPage.jsx` -> `src/platform/next/routing/next/FeedMediaNextPage.jsx`
- `src/app/next/routing/next/NextRouteHost.jsx` -> `src/platform/next/routing/next/NextRouteHost.jsx`
- `src/app/next/routing/next/ProfileNextPage.jsx` -> `src/platform/next/routing/next/ProfileNextPage.jsx`
- `src/app/next/routing/next/RoutePageShell.jsx` -> `src/platform/next/routing/next/RoutePageShell.jsx`
- `src/app/next/routing/next/feedMediaRouteUtils.js` -> `src/platform/next/routing/next/feedMediaRouteUtils.js`
- `src/app/next/routing/next/feedNavigationPaths.js` -> `src/platform/next/routing/next/feedNavigationPaths.js`
- `src/app/next/routing/next/profileRouteUtils.js` -> `src/platform/next/routing/next/profileRouteUtils.js`
- `src/app/next/routing/next/resolveServerRouteProps.js` -> `src/platform/next/routing/next/resolveServerRouteProps.js`
- `src/app/next/routing/next/scopedRouteUtils.js` -> `src/platform/next/routing/next/scopedRouteUtils.js`
- `src/app/next/routing/pages/ExplorePageRoute.jsx` -> `src/platform/next/routing/pages/ExplorePageRoute.jsx`
- `src/app/next/routing/pages/FollowingPageRoute.jsx` -> `src/platform/next/routing/pages/FollowingPageRoute.jsx`
- `src/app/next/routing/pages/ForumsPageRoute.jsx` -> `src/platform/next/routing/pages/ForumsPageRoute.jsx`
- `src/app/next/routing/pages/HistoryPageRoute.jsx` -> `src/platform/next/routing/pages/HistoryPageRoute.jsx`
- `src/app/next/routing/pages/HomePageRoute.jsx` -> `src/platform/next/routing/pages/HomePageRoute.jsx`
- `src/app/next/routing/pages/ListsPageRoute.jsx` -> `src/platform/next/routing/pages/ListsPageRoute.jsx`
- `src/app/next/routing/pages/LoginPageRoute.jsx` -> `src/platform/next/routing/pages/LoginPageRoute.jsx`
- `src/app/next/routing/pages/NotificationsPageRoute.jsx` -> `src/platform/next/routing/pages/NotificationsPageRoute.jsx`
- `src/app/next/routing/pages/SearchPageRoute.jsx` -> `src/platform/next/routing/pages/SearchPageRoute.jsx`
- `src/app/next/routing/pages/SettingsPageRoute.jsx` -> `src/platform/next/routing/pages/SettingsPageRoute.jsx`
- `src/app/next/routing/pages/TrendPageRoute.jsx` -> `src/platform/next/routing/pages/TrendPageRoute.jsx`
- `src/app/next/routing/state/PageViewStateScope.jsx` -> `src/platform/next/routing/state/PageViewStateScope.jsx`
- `src/app/next/routing/state/createDynamicScopedPageRoute.js` -> `src/platform/next/routing/state/createDynamicScopedPageRoute.js`
- `src/app/next/routing/state/createScopedPageRoute.js` -> `src/platform/next/routing/state/createScopedPageRoute.js`

## 2) Archivos que además salieron a `src/features/...` en este cambio

- Ninguno. En este ajuste solo se resolvió la colisión semántica `src/app` -> `src/platform/next`.

## 3) Imports actualizados (muestra exacta de puntos de entrada y consumidores)

- `app/home/page.jsx`
- `app/forums/page.jsx`
- `app/login/page.jsx`
- `src/interfaces/Home/logic/useHomeController.js`
- `src/interfaces/Profile/logic/useProfileController.js`
- `src/components/menus/NavigationSidebar/NavigationSidebar.jsx`
- `src/features/forums/repositories/forum/helpers.js`

## 4) Justificación: `app/` reservado a routing

- `app/**` mantiene pages/rutas de Next y ahora consume infraestructura desde `src/platform/next/**` sin compartir nombre de contenedor.
