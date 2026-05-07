/**
 * @file Application route for FollowingPage.
 */
import FollowingPage from "@/interfaces/Following";
import ScopedPageRoute from "@/application/state/createScopedPageRoute";

export function FollowingPageRouteView() {
  return (
    <ScopedPageRoute
      component={FollowingPage}
      pageKey="following"
      scope={{ routeKey: "following" }}
    />
  );
}

export function FollowingPageRouteStandalone() {
  return <FollowingPageRouteView />;
}

export default function FollowingPageRoute() {
  return <FollowingPageRouteStandalone />;
}
