import { Navigate, useLocation, useParams, useRoutes } from "react-router-dom";
import HomePage from "../interfaces/Home";
import ExplorePage from "../interfaces/Explore";
import SiguiendoPage from "../interfaces/Siguiendo";
import ProfilePage from "../interfaces/Profile";
import HistorialPage from "../interfaces/Historial";
import NotificacionesPage from "../interfaces/Notificaciones";
import ListasPage from "../interfaces/Listas";
import ForosPage from "../interfaces/Foros";
import TrendDetailPage from "../interfaces/Explore/TrendDetail";
import LoginPage from "../interfaces/Login";
import NotFoundPage from "../interfaces/NotFound";
import { ViewStateScopeProvider } from "../shared/contexts/ViewStateScopeContext";
import { hasProfileHandle } from "../shared/data/profiles";
import AppShell from "./AppShell";
import {
  APP_ROUTES,
  ROUTE_IDS,
  ROUTE_SECTION_IDS,
  SECTION_ROOT_PATH_BY_SECTION,
} from "./navigation/config/routes.config";

const ROUTE_ELEMENT_BY_KEY = {
  home: (routeElements) => routeElements.home,
  explorar: (routeElements) => routeElements.explorar,
  trendDetail: (routeElements) => routeElements.trendDetail,
  foros: (routeElements) => routeElements.foros,
  siguiendo: (routeElements) => routeElements.siguiendo,
  historial: (routeElements) => routeElements.historial,
  notificaciones: (routeElements) => routeElements.notificaciones,
  listas: (routeElements) => routeElements.listas,
  perfil: (routeElements) => routeElements.perfil,
};

export function createAppShellChildRoutes(routeElements) {
  return APP_ROUTES.map((route) => {
    const resolveElement = ROUTE_ELEMENT_BY_KEY[route.elementKey];

    if (!resolveElement) {
      throw new Error(`Route ${route.path} is missing an elementKey mapping.`);
    }

    const element = resolveElement(routeElements);

    if (!element) {
      throw new Error(`Route ${route.path} resolved to an empty route element.`);
    }

    return {
      path: route.path.startsWith("/") ? route.path.slice(1) : route.path,
      element,
    };
  });
}


function LegacyProfileRedirect() {
  const params = useParams();
  const normalizedHandle = params.handle ? `@${String(params.handle).replace(/^@+/, "")}` : "";
  const normalizedTab = typeof params.tab === "string" && params.tab.trim() ? params.tab.trim() : "";

  if (!normalizedHandle) {
    return <Navigate to="/home" replace />;
  }

  const targetPath = normalizedTab
    ? `/${normalizedHandle}/tab/${normalizedTab}`
    : `/${normalizedHandle}`;

  return <Navigate to={targetPath} replace />;
}

function ProtectedShell({ isAuthenticated, shellProps, routeContext }) {
  const location = useLocation();

  if (!isAuthenticated) {
    const from = `${location.pathname}${location.search}${location.hash}`;
    return <Navigate to="/login" replace state={{ from }} />;
  }

  return (
    <AppShell
      {...shellProps}
      homeScopeValue={routeContext.homeScopeValue}
      composerController={routeContext.composerController}
    />
  );
}

function LoginRoute({ isAuthenticated, onLogin }) {
  const location = useLocation();
  const fallbackPath = SECTION_ROOT_PATH_BY_SECTION[ROUTE_SECTION_IDS.HOME];
  const from = typeof location.state?.from === "string" ? location.state.from : fallbackPath;

  if (isAuthenticated) {
    return <Navigate to={from || fallbackPath} replace />;
  }

  return <LoginPage onLogin={onLogin} />;
}

function buildRouteElements(routeContext) {
  const {
    routeInfo,
    homeScopeValue,
    currentProfileHandle,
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

  const resolvedProfileHandle =
    routeInfo.params.handle ?? activeProfileHandle ?? currentProfileHandle;
  const hasKnownProfile =
    !routeInfo.params.handle || hasProfileHandle(resolvedProfileHandle);


  const homeElement = (
    <ViewStateScopeProvider value={homeScopeValue}>
      <HomePage
        shouldOpenComposer={composerController.pendingComposer}
        composerPresetPost={composerController.composerPresetPost}
        onComposerIntentHandled={composerController.handleComposerIntentHandled}
        onComposerClosed={composerController.handleComposerClosed}
        composerForumContext={composerController.composerForumContext}
        initialSelectedMediaId={routeInfo.params.mediaId ?? null}
      />
    </ViewStateScopeProvider>
  );

  const exploreElement = (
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
  );

  const forosElement = (
    <ViewStateScopeProvider
      value={{
        routeKey: "foros",
        initialScrollTop: forosViewState.scrollTop ?? 0,
        initialActiveTab: routeInfo.params.tab ?? forosViewState.activeTab ?? "inicio",
        initialActiveForumId: routeInfo.params.forumId ?? forosViewState.activeForumId ?? null,
        initialSelectedOpinionId:
          routeInfo.params.opinionId ?? forosViewState.selectedOpinionId ?? null,
        initialSelectedNewsId:
          routeInfo.params.newsId ?? forosViewState.selectedNewsId ?? null,
        initialSelectedPostId: routeInfo.params.postId ?? forosViewState.selectedPostId ?? null,
        onRememberState: (snapshot) => rememberViewState("foros", snapshot),
      }}
    >
      <ForosPage />
    </ViewStateScopeProvider>
  );

  const historialElement = (
    <ViewStateScopeProvider
      value={{
        routeKey: "history",
        initialActiveTab: routeInfo.params.tab ?? historyViewState.activeTab ?? "posts",
        initialScrollTop: historyViewState.scrollTop ?? 0,
        initialSelectedPostId:
          routeInfo.params.postId ?? historyViewState.selectedPostId ?? null,
        onRememberState: (snapshot) => rememberViewState("history", snapshot),
      }}
    >
      <HistorialPage />
    </ViewStateScopeProvider>
  );

  const listasElement = (
    <ViewStateScopeProvider
      value={{
        routeKey: "lists",
        initialScrollTop: listsViewState.scrollTop ?? 0,
        initialActiveListId: routeInfo.params.listId ?? listsViewState.activeListId ?? null,
        initialSelectedPostId: routeInfo.params.postId ?? listsViewState.selectedPostId ?? null,
        onRememberState: (snapshot) => rememberViewState("lists", snapshot),
      }}
    >
      <ListasPage />
    </ViewStateScopeProvider>
  );

  const perfilElement =
    resolvedProfileHandle && hasKnownProfile ? (
      <ViewStateScopeProvider
        value={{
          routeKey: routeInfo.routeKey,
          initialScrollTop: profileViewState.scrollTop ?? 0,
          initialSelectedPostId:
            routeInfo.params.postId ?? profileViewState.selectedPostId ?? null,
          initialSelectedOpinionId:
            routeInfo.params.opinionId ?? profileViewState.selectedOpinionId ?? null,
          initialActiveTab: routeInfo.params.tab ?? profileViewState.activeTab ?? "posts",
          onRememberState: rememberProfileState,
        }}
      >
        <ProfilePage
          profileHandle={resolvedProfileHandle}
          fallbackProfile={profileFallbackData}
          showProfileBackButton={Boolean(profileReturnInfo)}
        />
      </ViewStateScopeProvider>
    ) : (
      <NotFoundPage />
    );

  return {
    home: homeElement,
    explorar: exploreElement,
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
    foros: forosElement,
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
    historial: historialElement,
    notificaciones: (
      <ViewStateScopeProvider
        value={{
          routeKey: "notifications",
          initialActiveTab: routeInfo.params.tab ?? notificationsViewState.activeTab ?? "todos",
          initialScrollTop: notificationsViewState.scrollTop ?? 0,
          onRememberState: (snapshot) => rememberViewState("notifications", snapshot),
        }}
      >
        <NotificacionesPage />
      </ViewStateScopeProvider>
    ),
    listas: listasElement,
    perfil: perfilElement,
    notFound: <NotFoundPage />,
  };
}

export function AppRoutes({ shellProps, routeContext, auth, locationPathname }) {
  const routeElements = buildRouteElements(routeContext);
  const fallbackPath = SECTION_ROOT_PATH_BY_SECTION[ROUTE_SECTION_IDS.HOME];

  return useRoutes([
    {
      path: "/login",
      element: <LoginRoute isAuthenticated={auth.isAuthenticated} onLogin={auth.onLogin} />,
    },
    {
      path: "/",
      element: (
        <ProtectedShell
          isAuthenticated={auth.isAuthenticated}
          shellProps={shellProps}
          routeContext={routeContext}
        />
      ),
      children: [
        { index: true, element: <Navigate to={fallbackPath} replace /> },
        { path: "perfil/:handle", element: <LegacyProfileRedirect /> },
        { path: "perfil/:handle/:tab", element: <LegacyProfileRedirect /> },
        ...createAppShellChildRoutes(routeElements),
        { path: "*", element: routeElements.notFound },
      ],
    },
  ], locationPathname);
}
