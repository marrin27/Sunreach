import { Navigate, useRoutes } from "react-router-dom";
import HomePage from "../interfaces/Home";
import ExplorePage from "../interfaces/Explore";
import SiguiendoPage from "../interfaces/Siguiendo";
import ProfilePage from "../interfaces/Profile";
import HistorialPage from "../interfaces/Historial";
import NotificacionesPage from "../interfaces/Notificaciones";
import ListasPage from "../interfaces/Listas";
import ForosPage from "../interfaces/Foros";
import TrendDetailPage from "../interfaces/Explore/TrendDetail";
import { ViewStateScopeProvider } from "../shared/contexts/ViewStateScopeContext";
import AppShell from "./AppShell";

function buildRouteElements(routeContext) {
  const {
    routeInfo,
    homeScopeValue,
    activeProfileHandle,
    profileFallbackData,
    profileReturnInfo,
    exploreViewState,
    exploreSearchViewState,
    trendViewState,
    forosViewState,
    followingViewState,
    historyViewState,
    notificationsViewState,
    listsViewState,
    profileViewState,
    composerController,
    navigationController,
    rememberTrendStateHandler,
    rememberProfileState,
    rememberViewState,
  } = routeContext;

  return {
    home: (
      <ViewStateScopeProvider value={homeScopeValue}>
        <HomePage
          shouldOpenComposer={composerController.pendingComposer}
          composerPresetPost={composerController.composerPresetPost}
          onComposerIntentHandled={composerController.handleComposerIntentHandled}
          onComposerClosed={composerController.handleComposerClosed}
          composerForumContext={composerController.composerForumContext}
        />
      </ViewStateScopeProvider>
    ),
    explorar: (
      <ViewStateScopeProvider
        value={{
          routeKey: "explore",
          initialActiveTab: exploreViewState.activeTab,
          initialScrollTop: exploreViewState.scrollTop,
          initialSearchState: exploreSearchViewState,
          onRememberState: (snapshot) => rememberViewState("explore", snapshot),
          onRememberSearchState: (snapshot) => rememberViewState("explore-search", snapshot),
        }}
      >
        <ExplorePage onOpenTrend={navigationController.handleOpenTrend} />
      </ViewStateScopeProvider>
    ),
    trendDetail: (
      <ViewStateScopeProvider
        value={{
          routeKey: routeInfo.routeKey,
          initialScrollTop: trendViewState.scrollTop ?? 0,
          initialSelectedPostId: trendViewState.selectedPostId ?? null,
          onRememberState: rememberTrendStateHandler,
        }}
      >
        <TrendDetailPage
          trendId={routeInfo.params.trendId}
          onCloseTrend={navigationController.handleCloseTrend}
        />
      </ViewStateScopeProvider>
    ),
    foros: (
      <ViewStateScopeProvider
        value={{
          routeKey: "foros",
          initialScrollTop: forosViewState.scrollTop ?? 0,
          initialActiveTab: forosViewState.activeTab ?? "inicio",
          initialActiveForumId: routeInfo.params.forumId ?? forosViewState.activeForumId ?? null,
          initialSelectedOpinionId:
            routeInfo.params.opinionId ?? forosViewState.selectedOpinionId ?? null,
          initialSelectedNewsId: forosViewState.selectedNewsId ?? null,
          initialSelectedPostId: forosViewState.selectedPostId ?? null,
          onRememberState: (snapshot) => rememberViewState("foros", snapshot),
        }}
      >
        <ForosPage />
      </ViewStateScopeProvider>
    ),
    siguiendo: (
      <ViewStateScopeProvider
        value={{
          routeKey: "following",
          initialScrollTop: followingViewState.scrollTop ?? 0,
          onRememberState: (snapshot) => rememberViewState("following", snapshot),
        }}
      >
        <SiguiendoPage />
      </ViewStateScopeProvider>
    ),
    historial: (
      <ViewStateScopeProvider
        value={{
          routeKey: "history",
          initialActiveTab: historyViewState.activeTab ?? "posts",
          initialScrollTop: historyViewState.scrollTop ?? 0,
          initialSelectedPostId: historyViewState.selectedPostId ?? null,
          onRememberState: (snapshot) => rememberViewState("history", snapshot),
        }}
      >
        <HistorialPage />
      </ViewStateScopeProvider>
    ),
    notificaciones: (
      <ViewStateScopeProvider
        value={{
          routeKey: "notifications",
          initialActiveTab: notificationsViewState.activeTab ?? "todos",
          initialScrollTop: notificationsViewState.scrollTop ?? 0,
          onRememberState: (snapshot) => rememberViewState("notifications", snapshot),
        }}
      >
        <NotificacionesPage />
      </ViewStateScopeProvider>
    ),
    listas: (
      <ViewStateScopeProvider
        value={{
          routeKey: "lists",
          initialScrollTop: listsViewState.scrollTop ?? 0,
          initialActiveListId: routeInfo.params.listId ?? listsViewState.activeListId ?? null,
          initialSelectedPostId: listsViewState.selectedPostId ?? null,
          onRememberState: (snapshot) => rememberViewState("lists", snapshot),
        }}
      >
        <ListasPage />
      </ViewStateScopeProvider>
    ),
    perfil:
      routeInfo.routeKey.startsWith("profile:") && activeProfileHandle ? (
        <ViewStateScopeProvider
          value={{
            routeKey: routeInfo.routeKey,
            initialScrollTop: profileViewState.scrollTop ?? 0,
            initialSelectedPostId: profileViewState.selectedPostId ?? null,
            initialSelectedOpinionId: profileViewState.selectedOpinionId ?? null,
            initialActiveTab: routeInfo.params.tab ?? profileViewState.activeTab ?? "posts",
            onRememberState: rememberProfileState,
          }}
        >
          <ProfilePage
            profileHandle={activeProfileHandle}
            fallbackProfile={profileFallbackData}
            showProfileBackButton={Boolean(profileReturnInfo)}
          />
        </ViewStateScopeProvider>
      ) : null,
  };
}

export function AppRoutes({ shellProps, routeContext }) {
  const routeElements = buildRouteElements(routeContext);

  return useRoutes([
    { path: "/", element: <Navigate to="/home" replace /> },
    {
      element: (
        <AppShell
          {...shellProps}
          homeScopeValue={routeContext.homeScopeValue}
          composerController={routeContext.composerController}
        />
      ),
      children: [
        { path: "/home", element: routeElements.home },
        { path: "/explorar", element: routeElements.explorar },
        { path: "/explorar/trend/:trendId", element: routeElements.trendDetail },
        { path: "/foros", element: routeElements.foros },
        { path: "/foros/:forumId", element: routeElements.foros },
        { path: "/siguiendo", element: routeElements.siguiendo },
        { path: "/historial", element: routeElements.historial },
        { path: "/notificaciones", element: routeElements.notificaciones },
        { path: "/listas", element: routeElements.listas },
        { path: "/listas/:listId", element: routeElements.listas },
        { path: "/perfil/:handle", element: routeElements.perfil },
        { path: "/perfil/:handle/:tab", element: routeElements.perfil },
        { path: "/post/:postId", element: routeElements.home },
        { path: "/opinion/:opinionId", element: routeElements.foros },
      ],
    },
    { path: "*", element: <Navigate to="/home" replace /> },
  ]);
}
