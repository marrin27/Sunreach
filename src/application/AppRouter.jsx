import React, { lazy, Suspense } from "react";
import { Navigate, Route, Routes, useLocation } from "react-router-dom";
import {
  useClientLocation,
  useClientNavigate,
  useClientParams,
  useClientSearchParams,
} from "@/application/routing/clientNavigation";
import BrowserRouteHost from "@/application/appShell/BrowserRouteHost";
import AppShellLayout from "@/application/appShell/AppShellLayout";
import { HOME_PATH, ROUTE_PATHS, SIGNUP_PATH } from "@/application/routing/paths";
import { buildHomePostPath, buildSearchResultsPath } from "@/application/routing/viewPaths";
import AppBootSplash from "@/application/AppBootSplash";
import PostEntityRouteHost from "@/application/routes/connectors/PostEntityRouteHostConnector";

// Views are lazy-loaded to separate complete screens and load the base shell
// early. `_Standalone` routes receive their own parameters so they can work
// inside React Router without depending on the browser route host.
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
const LoginViewRouteStandalone = lazy(() =>
  import("@/application/routes/LoginRoute").then((module) => ({ default: module.LoginViewRouteStandalone }))
);
const SignUpViewRouteStandalone = lazy(() =>
  import("@/application/routes/SignUpRoute").then((module) => ({ default: module.SignUpViewRouteStandalone }))
);
const ForumsRoute = lazy(() => import("@/application/routes/connectors/ForumsRouteConnector"));
const ScopedProfileRoute = lazy(() => import("@/application/routes/connectors/ScopedProfileRouteConnector"));
const NotFoundPage = lazy(() => import("@/interfaces/NotFound"));

function useCurrentRoute() {
  const location = useClientLocation();
  return {
    pathname: location.pathname,
    search: location.search,
    searchWithPrefix: location.search ? (location.search.startsWith("?") ? location.search : `?${location.search}`) : "",
    fullPath: `${location.pathname}${location.search}`,
  };
}

function HostedRoute({ children }) {
  return <BrowserRouteHost>{children}</BrowserRouteHost>;
}

function HomeTabRoute() {
  const { tab } = useClientParams();
  return (
    <HostedRoute>
      <HomeViewRouteStandalone pathname={tab ? buildHomePostPath(tab) : HOME_PATH} tab={tab} />
    </HostedRoute>
  );
}

function ExploreRoute() {
  const navigate = useClientNavigate();
  const searchParams = useClientSearchParams();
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
  const navigate = useClientNavigate();
  const { tab } = useClientParams();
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
  const navigate = useClientNavigate();
  const route = useCurrentRoute();
  const pathname = scope === "forums" ? ROUTE_PATHS.forumsSearch : buildSearchResultsPath();
  return (
    <HostedRoute>
      <SearchViewRouteStandalone
        scope={scope}
        pathname={pathname}
        search={route.search}
        onNavigatePath={(targetPath) => navigate(targetPath)}
      />
    </HostedRoute>
  );
}

function TrendRoute() {
  const navigate = useClientNavigate();
  const { trendId } = useClientParams();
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
  const navigate = useClientNavigate();
  const route = useCurrentRoute();
  const { tab } = useClientParams();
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
  const { tab } = useClientParams();
  const route = useCurrentRoute();
  return (
    <HostedRoute>
      <NotificationsViewRouteStandalone pathname={route.pathname} tab={tab} />
    </HostedRoute>
  );
}

function ListsRoute() {
  const navigate = useClientNavigate();
  const route = useCurrentRoute();
  const { listId } = useClientParams();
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
  const navigate = useClientNavigate();
  const route = useCurrentRoute();
  const { section } = useClientParams();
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
  const navigate = useClientNavigate();
  const route = useCurrentRoute();
  return (
    <LoginViewRouteStandalone
      search={route.search}
      onNavigatePath={(targetPath) => navigate(targetPath, { replace: true })}
    />
  );
}

function SignUpRoute() {
  const navigate = useClientNavigate();
  const route = useCurrentRoute();
  return (
    <SignUpViewRouteStandalone
      search={route.search}
      onNavigatePath={(targetPath) => navigate(targetPath, { replace: true })}
    />
  );
}

/**
 * Error boundary that wraps routed pages so a render failure in one page
 * does not blank the whole application shell.
 */
class AppRouteErrorBoundary extends React.Component {
  state = { hasError: false, error: null };

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, info) {
    // eslint-disable-next-line no-console
    console.error("Route render error:", error, info?.componentStack);
  }

  componentDidUpdate(prevProps) {
    // Clear the error when the user navigates elsewhere.
    if (this.state.hasError && prevProps.resetKey !== this.props.resetKey) {
      this.setState({ hasError: false, error: null });
    }
  }

  handleRetry = () => {
    this.setState({ hasError: false, error: null });
  };

  render() {
    if (this.state.hasError) {
      return (
        <div style={{ padding: 24, textAlign: "center" }}>
          <h2>Error loading this page</h2>
          <p>{this.state.error?.message ?? String(this.state.error)}</p>
          <button onClick={this.handleRetry} style={{ marginTop: 12 }}>
            Try again
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

/**
 * Top-level React Router composition for the application.
 *
 * Routes are split between standalone lazy views, the persistent app shell,
 * and canonical post entity/media resolution. An error boundary isolates
 * route-render failures from the rest of the shell.
 *
 * @returns {import("react").ReactElement} Application route tree.
 */
export default function AppRouter() {
  const location = useLocation();

  return (
    <AppRouteErrorBoundary resetKey={location.pathname}>
      <Suspense fallback={<AppBootSplash />}>
        <Routes>
        <Route path="/" element={<Navigate to={HOME_PATH} replace />} />
        <Route path={ROUTE_PATHS.login} element={<LoginRoute />} />
        <Route path={SIGNUP_PATH} element={<SignUpRoute />} />
        <Route element={<AppShellLayout />}>
          <Route path={ROUTE_PATHS.home} element={<HostedRoute><HomeViewRoute /></HostedRoute>} />
          <Route path={ROUTE_PATHS.homeTab(":tab")} element={<HomeTabRoute />} />
          <Route path={ROUTE_PATHS.explore} element={<ExploreRoute />} />
          <Route path={ROUTE_PATHS.exploreTab(":tab")} element={<ExploreTabRoute />} />
          <Route path={ROUTE_PATHS.search} element={<SearchRoute scope="explore" />} />
          <Route path={ROUTE_PATHS.trend(":trendId")} element={<TrendRoute />} />
          <Route path={ROUTE_PATHS.forums} element={<ForumsRoute />} />
          <Route path={ROUTE_PATHS.forumsTab(":tab")} element={<ForumsRoute mode="overview-tab" />} />
          <Route path={ROUTE_PATHS.forumsSearch} element={<SearchRoute scope="forums" />} />
          <Route path={ROUTE_PATHS.forumDetail(":forumId")} element={<ForumsRoute mode="forum" />} />
          <Route path={ROUTE_PATHS.forumDetailTab(":forumId", ":tab")} element={<ForumsRoute mode="forum-tab" />} />
          <Route path={ROUTE_PATHS.following} element={<HostedRoute><FollowingViewRouteStandalone /></HostedRoute>} />
          <Route path={ROUTE_PATHS.history} element={<HistoryRoute />} />
          <Route path={ROUTE_PATHS.historyTab(":tab")} element={<HistoryRoute />} />
          <Route path={ROUTE_PATHS.notifications} element={<NotificationsRoute />} />
          <Route path={ROUTE_PATHS.notificationsTab(":tab")} element={<NotificationsRoute />} />
          <Route path={ROUTE_PATHS.lists} element={<ListsRoute />} />
          <Route path={ROUTE_PATHS.listDetail(":listId")} element={<ListsRoute />} />
          <Route path={ROUTE_PATHS.settings} element={<SettingsRoute />} />
          <Route path={ROUTE_PATHS.settingsSection(":section")} element={<SettingsRoute />} />
          <Route path={ROUTE_PATHS.postDetail("u", ":ownerSlug", ":postType", ":publicId")} element={<PostEntityRouteHost scope="u" />} />
          <Route path={ROUTE_PATHS.postMedia("u", ":ownerSlug", ":postType", ":publicId", ":mediaType", ":mediaId")} element={<PostEntityRouteHost scope="u" media />} />
          <Route path={ROUTE_PATHS.postDetail("f", ":ownerSlug", ":postType", ":publicId")} element={<PostEntityRouteHost scope="f" />} />
          <Route path={ROUTE_PATHS.postMedia("f", ":ownerSlug", ":postType", ":publicId", ":mediaType", ":mediaId")} element={<PostEntityRouteHost scope="f" media />} />
          <Route path={ROUTE_PATHS.profileTab(":handle", ":tab")} element={<ScopedProfileRoute withTab />} />
          <Route path={ROUTE_PATHS.profile(":handle")} element={<ScopedProfileRoute />} />
        </Route>
        <Route path="*" element={<HostedRoute><NotFoundPage /></HostedRoute>} />
      </Routes>
      </Suspense>
    </AppRouteErrorBoundary>
  );
}
