import { lazy, Suspense } from "react";
import { Navigate, Route, Routes, useLocation, useNavigate, useParams, useSearchParams } from "react-router-dom";
import BrowserRouteHost from "@/application/routeShell/BrowserRouteHost";
import { HOME_PATH, ROUTE_PATHS } from "@/application/navigation/paths";
import { buildHomeFeedPath, buildSearchResultsPath } from "@/application/navigation/viewPaths";

const HomePageRoute = lazy(() => import("@/application/pages/HomePageRoute"));
const HomePageRouteStandalone = lazy(() =>
  import("@/application/pages/HomePageRoute").then((module) => ({ default: module.HomePageRouteStandalone }))
);
const ExplorePageRouteStandalone = lazy(() =>
  import("@/application/pages/ExplorePageRoute").then((module) => ({ default: module.ExplorePageRouteStandalone }))
);
const SearchPageRouteStandalone = lazy(() =>
  import("@/application/pages/SearchPageRoute").then((module) => ({ default: module.SearchPageRouteStandalone }))
);
const TrendPageRouteStandalone = lazy(() =>
  import("@/application/pages/TrendPageRoute").then((module) => ({ default: module.TrendPageRouteStandalone }))
);
const FollowingPageRouteStandalone = lazy(() =>
  import("@/application/pages/FollowingPageRoute").then((module) => ({ default: module.FollowingPageRouteStandalone }))
);
const HistoryPageRouteStandalone = lazy(() =>
  import("@/application/pages/HistoryPageRoute").then((module) => ({ default: module.HistoryPageRouteStandalone }))
);
const NotificationsPageRouteStandalone = lazy(() =>
  import("@/application/pages/NotificationsPageRoute").then((module) => ({ default: module.NotificationsPageRouteStandalone }))
);
const ListsPageRouteStandalone = lazy(() =>
  import("@/application/pages/ListsPageRoute").then((module) => ({ default: module.ListsPageRouteStandalone }))
);
const SettingsPageRouteStandalone = lazy(() =>
  import("@/application/pages/SettingsPageRoute").then((module) => ({ default: module.SettingsPageRouteStandalone }))
);
const LoginPageRouteStandalone = lazy(() =>
  import("@/application/pages/LoginPageRoute").then((module) => ({ default: module.LoginPageRouteStandalone }))
);
const ForumsRoute = lazy(() => import("@/application/router/routes/ForumsRoute"));
const ScopedProfileRoute = lazy(() => import("@/application/router/routes/ScopedProfileRoute"));
const FeedEntityRouteHost = lazy(() => import("@/application/router/routes/FeedEntityRouteHost"));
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
      <HomePageRouteStandalone pathname={tab ? buildHomeFeedPath(tab) : HOME_PATH} tab={tab} />
    </HostedRoute>
  );
}

function ExploreRoute() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  return (
    <HostedRoute>
      <ExplorePageRouteStandalone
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
      <ExplorePageRouteStandalone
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
      <SearchPageRouteStandalone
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
      <TrendPageRouteStandalone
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
      <HistoryPageRouteStandalone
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
      <NotificationsPageRouteStandalone pathname={route.pathname} tab={tab} />
    </HostedRoute>
  );
}

function ListsRoute() {
  const navigate = useNavigate();
  const route = useCurrentRoute();
  const { listId } = useParams();
  return (
    <HostedRoute>
      <ListsPageRouteStandalone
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
      <SettingsPageRouteStandalone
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
    <LoginPageRouteStandalone
      search={route.searchWithPrefix}
      onNavigatePath={(targetPath) => navigate(targetPath, { replace: true })}
    />
  );
}

export default function AppRouter() {
  return (
    <Suspense fallback={null}>
      <Routes>
        <Route path="/" element={<Navigate to={HOME_PATH} replace />} />
        <Route path="/login" element={<LoginRoute />} />
        <Route path="/home" element={<HostedRoute><HomePageRoute /></HostedRoute>} />
        <Route path="/home/tabs/:tab" element={<HomeTabRoute />} />
        <Route path="/explore" element={<ExploreRoute />} />
        <Route path="/explore/tabs/:tab" element={<ExploreTabRoute />} />
        <Route path="/explore/search" element={<SearchRoute scope="explore" />} />
        <Route path="/explore/trend/:trendId" element={<TrendRoute />} />
        <Route path="/forums" element={<ForumsRoute />} />
        <Route path="/forums/tabs/:tab" element={<ForumsRoute mode="overview-tab" />} />
        <Route path="/forums/search" element={<SearchRoute scope="forums" />} />
        <Route path="/forums/:forumId" element={<ForumsRoute mode="forum" />} />
        <Route path="/forums/:forumId/tabs/:tab" element={<ForumsRoute mode="forum-tab" />} />
        <Route path="/following" element={<HostedRoute><FollowingPageRouteStandalone /></HostedRoute>} />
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
        <Route path="/:scope/tabs/:tab" element={<ScopedProfileRoute withTab />} />
        <Route path="/:scope" element={<ScopedProfileRoute />} />
        <Route path="*" element={<HostedRoute><NotFoundPage /></HostedRoute>} />
      </Routes>
    </Suspense>
  );
}
