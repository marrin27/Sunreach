import { lazy, Suspense } from "react";
import { Navigate, Route, Routes, useLocation, useNavigate, useParams, useSearchParams } from "react-router-dom";
import BrowserRouteHost from "@/application/appShell/BrowserRouteHost";
import { HOME_PATH, ROUTE_PATHS } from "@/application/routing/paths";
import { buildHomeFeedPath, buildSearchResultsPath } from "@/application/routing/viewPaths";
import AppBootSplash from "@/application/AppBootSplash";

const HomeViewRoute = lazy(() => import("@/application/routes/HomeRoute"));
const HomeViewRouteStandalone = lazy(() =>
  import("@/application/routes/HomeRoute").then((module) => ({ default: module.HomeViewRouteStandalone }))
);
const ExploreViewRouteStandalone = lazy(() =>
  import("@/application/routes/ExploreRoute").then((module) => ({ default: module.ExploreViewRouteStandalone }))
);
const SearchViewRouteStandalone = lazy(() =>
  import("@/application/routes/SearchRoute").then((module) => ({ default: module.SearchViewRouteStandalone }))
);
const TrendViewRouteStandalone = lazy(() =>
  import("@/application/routes/TrendRoute").then((module) => ({ default: module.TrendViewRouteStandalone }))
);
const FollowingViewRouteStandalone = lazy(() =>
  import("@/application/routes/FollowingRoute").then((module) => ({ default: module.FollowingViewRouteStandalone }))
);
const HistoryViewRouteStandalone = lazy(() =>
  import("@/application/routes/HistoryRoute").then((module) => ({ default: module.HistoryViewRouteStandalone }))
);
const NotificationsViewRouteStandalone = lazy(() =>
  import("@/application/routes/NotificationsRoute").then((module) => ({ default: module.NotificationsViewRouteStandalone }))
);
const ListsViewRouteStandalone = lazy(() =>
  import("@/application/routes/ListsRoute").then((module) => ({ default: module.ListsViewRouteStandalone }))
);
const SettingsViewRouteStandalone = lazy(() =>
  import("@/application/routes/SettingsRoute").then((module) => ({ default: module.SettingsViewRouteStandalone }))
);
//  Código corregido:
const LoginViewRouteStandalone = lazy(() =>
  import("@/application/routes/LoginRoute").then((module) => ({ default: module.LoginViewRouteStandalone }))
);
const SignUpViewRouteStandalone = lazy(() =>
  import("@/application/routes/SignUpRoute").then((module) => ({ default: module.SignUpViewRouteStandalone }))
);
const ForumsRoute = lazy(() => import("@/application/routes/connectors/ForumsRouteConnector"));
const ScopedProfileRoute = lazy(() => import("@/application/routes/connectors/ScopedProfileRouteConnector"));
const FeedEntityRouteHost = lazy(() => import("@/application/routes/connectors/FeedEntityRouteHostConnector"));
const NotFoundPage = lazy(() => import("@/interfaces/NotFound"));

function useCurrentRoute() {
  const location = useLocation();
  return {
    pathname: location.pathname,
    search: location.search,
    searchWithPrefix: location.search,
    fullPath: `${location.pathname}${location.search}`,
  };
}

function HostedRoute({ children }) {
  return <BrowserRouteHost>{children}</BrowserRouteHost>;
}

function HomeTabRoute() {
  const { tab } = useParams();
  return (
    <HostedRoute>
      <HomeViewRouteStandalone pathname={tab ? buildHomeFeedPath(tab) : HOME_PATH} tab={tab} />
    </HostedRoute>
  );
}

function ExploreRoute() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  return (
    <HostedRoute>
      <ExploreViewRouteStandalone
        pathname={ROUTE_PATHS.explore}
        tab={searchParams.get("tab") ?? undefined}
        onNavigate={(targetPath) => navigate(targetPath)}
      />
    </HostedRoute>
  );
}

function ExploreTabRoute() {
  const navigate = useNavigate();
  const { tab } = useParams();
  return (
    <HostedRoute>
      <ExploreViewRouteStandalone
        pathname={ROUTE_PATHS.exploreTab(tab)}
        tab={tab}
        onNavigate={(targetPath) => navigate(targetPath)}
      />
    </HostedRoute>
  );
}

function SearchRoute({ scope = "explore" }) {
  const navigate = useNavigate();
  const route = useCurrentRoute();
  const pathname = scope === "forums" ? ROUTE_PATHS.forumsSearch : buildSearchResultsPath();
  return (
    <HostedRoute>
      <SearchViewRouteStandalone
        scope={scope}
        pathname={pathname}
        search={route.searchWithPrefix}
        onNavigatePath={(targetPath) => navigate(targetPath)}
      />
    </HostedRoute>
  );
}

function TrendRoute() {
  const navigate = useNavigate();
  const { trendId } = useParams();
  const route = useCurrentRoute();
  return (
    <HostedRoute>
      <TrendViewRouteStandalone
        trendId={trendId}
        search={route.searchWithPrefix}
        onNavigatePath={(targetPath) => navigate(targetPath)}
      />
    </HostedRoute>
  );
}

function HistoryRoute() {
  const navigate = useNavigate();
  const route = useCurrentRoute();
  const { tab } = useParams();
  return (
    <HostedRoute>
      <HistoryViewRouteStandalone
        pathname={route.fullPath}
        tab={tab}
        onNavigatePath={(targetPath) => navigate(targetPath)}
      />
    </HostedRoute>
  );
}

function NotificationsRoute() {
  const { tab } = useParams();
  const route = useCurrentRoute();
  return (
    <HostedRoute>
      <NotificationsViewRouteStandalone pathname={route.pathname} tab={tab} />
    </HostedRoute>
  );
}

function ListsRoute() {
  const navigate = useNavigate();
  const route = useCurrentRoute();
  const { listId } = useParams();
  return (
    <HostedRoute>
      <ListsViewRouteStandalone
        pathname={route.pathname}
        listId={listId}
        onNavigatePath={(targetPath) => navigate(targetPath)}
      />
    </HostedRoute>
  );
}

function SettingsRoute() {
  const navigate = useNavigate();
  const route = useCurrentRoute();
  const { section } = useParams();
  return (
    <HostedRoute>
      <SettingsViewRouteStandalone
        pathname={route.pathname}
        section={section}
        onNavigatePath={(targetPath) => navigate(targetPath)}
      />
    </HostedRoute>
  );
}

function LoginRoute() {
  const navigate = useNavigate();
  const route = useCurrentRoute();
  return (
    <LoginViewRouteStandalone
      search={route.searchWithPrefix}
      onNavigatePath={(targetPath) => navigate(targetPath, { replace: true })}
    />
  );
}

function SignUpRoute() {
  const navigate = useNavigate();
  const route = useCurrentRoute();
  return (
    <SignUpViewRouteStandalone
      search={route.searchWithPrefix}
      onNavigatePath={(targetPath) => navigate(targetPath, { replace: true })}
    />
  );
}

export default function AppRouter() {
  return (
    <Suspense fallback={<AppBootSplash />}>
      <Routes>
        <Route path="/" element={<Navigate to={HOME_PATH} replace />} />
        <Route path="/login" element={<LoginRoute />} />
        <Route path="/signup" element={<SignUpRoute />} />
        <Route path="/home" element={<HostedRoute><HomeViewRoute /></HostedRoute>} />
        <Route path="/home/tabs/:tab" element={<HomeTabRoute />} />
        <Route path="/explore" element={<ExploreRoute />} />
        <Route path="/explore/tabs/:tab" element={<ExploreTabRoute />} />
        <Route path="/explore/search" element={<SearchRoute scope="explore" />} />
        <Route path="/explore/trend/:trendId" element={<TrendRoute />} />
        <Route path="/forums" element={<ForumsRoute />} />
        <Route path="/forums/tabs/:tab" element={<ForumsRoute mode="overview-tab" />} />
        <Route path="/forums/search" element={<SearchRoute scope="forums" />} />
        <Route path="/f/:forumId" element={<ForumsRoute mode="forum" />} />
        <Route path="/f/:forumId/tabs/:tab" element={<ForumsRoute mode="forum-tab" />} />
        <Route path="/following" element={<HostedRoute><FollowingViewRouteStandalone /></HostedRoute>} />
        <Route path="/history" element={<HistoryRoute />} />
        <Route path="/history/tabs/:tab" element={<HistoryRoute />} />
        <Route path="/notifications" element={<NotificationsRoute />} />
        <Route path="/notifications/tabs/:tab" element={<NotificationsRoute />} />
        <Route path="/lists" element={<ListsRoute />} />
        <Route path="/lists/:listId" element={<ListsRoute />} />
        <Route path="/settings" element={<SettingsRoute />} />
        <Route path="/settings/:section" element={<SettingsRoute />} />
        <Route path="/u/:ownerSlug/:feedType/:publicId" element={<FeedEntityRouteHost scope="u" />} />
        <Route path="/u/:ownerSlug/:feedType/:publicId/:mediaType/:mediaId" element={<FeedEntityRouteHost scope="u" media />} />
        <Route path="/f/:ownerSlug/:feedType/:publicId" element={<FeedEntityRouteHost scope="f" />} />
        <Route path="/f/:ownerSlug/:feedType/:publicId/:mediaType/:mediaId" element={<FeedEntityRouteHost scope="f" media />} />
        <Route path="/u/:handle/tabs/:tab" element={<ScopedProfileRoute withTab />} />
        <Route path="/u/:handle" element={<ScopedProfileRoute />} />
        <Route path="*" element={<HostedRoute><NotFoundPage /></HostedRoute>} />
      </Routes>
    </Suspense>
  );
}
