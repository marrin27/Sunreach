import { Navigate, Route, Routes, useLocation } from "react-router-dom";
import AppLayout from "../layouts/AppLayout";
import AuthLayout from "../layouts/AuthLayout";
import RootLayout from "../layouts/RootLayout";
import { RedirectIfAuthenticated, RequireAuth } from "./routeGuards";
import { ROUTE_PATHS } from "./routePaths";
import HomePageRoute from "../pages/HomePageRoute";
import ExplorePageRoute from "../pages/ExplorePageRoute";
import TrendPageRoute from "../pages/TrendPageRoute";
import FollowingPageRoute from "../pages/FollowingPageRoute";
import NotificationsPageRoute from "../pages/NotificationsPageRoute";
import HistoryPageRoute from "../pages/HistoryPageRoute";
import ListsPageRoute from "../pages/ListsPageRoute";
import ForumsPageRoute from "../pages/ForumsPageRoute";
import ProfilePageRoute from "../pages/ProfilePageRoute";
import FeedEntityRoute from "../pages/FeedEntityRoute";
import LoginPageRoute from "../pages/LoginPageRoute";
import NotFoundPageRoute from "../pages/NotFoundPageRoute";

function AppRouteTree({ location }) {
  return (
    <Routes location={location}>
      <Route element={<RootLayout />}>
        <Route element={<RedirectIfAuthenticated />}>
          <Route element={<AuthLayout />}>
            <Route path={ROUTE_PATHS.login} element={<LoginPageRoute />} />
          </Route>
        </Route>

        <Route element={<RequireAuth />}>
          <Route path="/" element={<Navigate to={ROUTE_PATHS.home} replace />} />
          <Route element={<AppLayout />}>
            <Route path={ROUTE_PATHS.home} element={<HomePageRoute />} />
            <Route path={ROUTE_PATHS.explore} element={<ExplorePageRoute />} />
            <Route path={ROUTE_PATHS.trend()} element={<TrendPageRoute />} />
            <Route path={ROUTE_PATHS.following} element={<FollowingPageRoute />} />
            <Route path={ROUTE_PATHS.notifications} element={<NotificationsPageRoute />} />
            <Route path={ROUTE_PATHS.notificationsTab()} element={<NotificationsPageRoute />} />
            <Route path={ROUTE_PATHS.history} element={<HistoryPageRoute />} />
            <Route path={ROUTE_PATHS.historyTab()} element={<HistoryPageRoute />} />
            <Route path={ROUTE_PATHS.lists} element={<ListsPageRoute />} />
            <Route path={ROUTE_PATHS.listDetail()} element={<ListsPageRoute />} />
            <Route path="/lists/:listId" element={<ListsPageRoute />} />
            <Route path={ROUTE_PATHS.forums} element={<ForumsPageRoute />} />
            <Route path={ROUTE_PATHS.forumsTab()} element={<ForumsPageRoute />} />
            <Route path={ROUTE_PATHS.forumDetail()} element={<ForumsPageRoute />} />
            <Route path={ROUTE_PATHS.postDetail()} element={<FeedEntityRoute entityType="post" />} />
            <Route path={ROUTE_PATHS.opinionDetail()} element={<FeedEntityRoute entityType="opinion" />} />
            <Route path={ROUTE_PATHS.newsDetail()} element={<FeedEntityRoute entityType="news" />} />
            <Route path={ROUTE_PATHS.profileTab()} element={<ProfilePageRoute />} />
            <Route path={ROUTE_PATHS.profile()} element={<ProfilePageRoute />} />
          </Route>
        </Route>

        <Route path="*" element={<NotFoundPageRoute />} />
      </Route>
    </Routes>
  );
}

export default function AppRouter() {
  const location = useLocation();
  const isFeedDetailRoute = /^\/(post|opinion|news)\//.test(location.pathname);
  const backgroundLocation = isFeedDetailRoute ? location.state?.backgroundLocation : null;

  return (
    <>
      <AppRouteTree location={backgroundLocation || location} />
      {backgroundLocation ? (
        <Routes>
          <Route element={<RequireAuth />}>
            <Route element={<AppLayout />}>
              <Route path={ROUTE_PATHS.postDetail()} element={<FeedEntityRoute entityType="post" />} />
              <Route path={ROUTE_PATHS.opinionDetail()} element={<FeedEntityRoute entityType="opinion" />} />
              <Route path={ROUTE_PATHS.newsDetail()} element={<FeedEntityRoute entityType="news" />} />
            </Route>
          </Route>
        </Routes>
      ) : null}
    </>
  );
}
