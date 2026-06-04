import { Navigate, Route, Routes, useLocation, useNavigate, useParams, useSearchParams } from "react-router-dom";
import BrowserRouteHost from "@/application/routeShell/BrowserRouteHost";
import { HOME_PATH, ROUTE_PATHS } from "@/application/navigation/paths";
import { buildForumPath, buildHomeFeedPath, buildSearchResultsPath } from "@/application/navigation/viewPaths";
import { resolveReservedScopePath, resolveReservedScopeTabPath, resolveScopeContext } from "@/application/routeAdapters/scope/scopedRouteUtils";
import HomePageRoute from "@/application/pages/HomePageRoute";
import { HomePageRouteStandalone } from "@/application/pages/HomePageRoute";
import { ExplorePageRouteStandalone } from "@/application/pages/ExplorePageRoute";
import { SearchPageRouteStandalone } from "@/application/pages/SearchPageRoute";
import { TrendPageRouteStandalone } from "@/application/pages/TrendPageRoute";
import { ForumsPageRouteStandalone } from "@/application/pages/ForumsPageRoute";
import { FollowingPageRouteStandalone } from "@/application/pages/FollowingPageRoute";
import { HistoryPageRouteStandalone } from "@/application/pages/HistoryPageRoute";
import { NotificationsPageRouteStandalone } from "@/application/pages/NotificationsPageRoute";
import { ListsPageRouteStandalone } from "@/application/pages/ListsPageRoute";
import { SettingsPageRouteStandalone } from "@/application/pages/SettingsPageRoute";
import { LoginPageRouteStandalone } from "@/application/pages/LoginPageRoute";
import { ProfilePageRouteStandalone } from "@/application/pages/ProfilePageRoute";
import FeedEntityRoute from "@/application/routeAdapters/feed/FeedEntityRoute";
import FeedMediaRoute from "@/application/routeAdapters/feed/FeedMediaRoute";
import NotFoundPage from "@/interfaces/NotFound";
import { getForoByRouteOrId } from "@/features/forums/repositories";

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

function ForumsRoute({ mode }) {
  const navigate = useNavigate();
  const route = useCurrentRoute();
  const params = useParams();
  const routeForum = params.forumId ? getForoByRouteOrId(params.forumId) : null;

  if (params.forumId && !routeForum) {
    return <Navigate to={ROUTE_PATHS.forums} replace />;
  }

  const forumId = routeForum?.routeId ?? undefined;
  const pathname = forumId ? buildForumPath(forumId, params.tab) : route.pathname;
  const tab = mode === "overview-tab" ? params.tab : undefined;
  const forumTab = mode === "forum-tab" ? params.tab : undefined;

  return (
    <HostedRoute>
      <ForumsPageRouteStandalone
        pathname={pathname}
        search={route.searchWithPrefix}
        tab={tab}
        forumId={forumId}
        forumTab={forumTab}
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

function ScopedProfileRoute({ withTab = false }) {
  const [searchParams] = useSearchParams();
  const params = useParams();
  const reservedPath = withTab
    ? resolveReservedScopeTabPath(params.scope, params.tab)
    : resolveReservedScopePath(params.scope);

  if (reservedPath) {
    return <Navigate to={reservedPath} replace />;
  }

  const scopeContext = resolveScopeContext(params.scope);
  if (!scopeContext || scopeContext.scopeType !== "profile") {
    return (
      <HostedRoute>
        <NotFoundPage />
      </HostedRoute>
    );
  }

  return (
    <HostedRoute>
      <ProfilePageRouteStandalone
        profileHandle={scopeContext.handle}
        profileUserId={searchParams.get("userId") ?? undefined}
        initialActiveTab={withTab ? params.tab : "news"}
      />
    </HostedRoute>
  );
}

function FeedEntityRouteHost({ scope, media = false }) {
  const [searchParams] = useSearchParams();
  const params = useParams();
  const searchParamsObject = Object.fromEntries(searchParams.entries());

  return media ? (
    <FeedMediaRoute scope={scope} params={params} searchParams={searchParamsObject} />
  ) : (
    <FeedEntityRoute scope={scope} params={params} searchParams={searchParamsObject} />
  );
}

export default function AppRouter() {
  return (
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
  );
}
