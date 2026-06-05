/**
 * @file Application route for FollowingPage.
 */
import FollowingPage from "@/interfaces/Following";
import ScopedViewRoute from "@/application/state/ScopedViewRoute";

export function FollowingViewRouteView() {
  return (
    <ScopedViewRoute
      component={FollowingPage}
      pageKey="following"
      scope={{ routeKey: "following" }}
    />
  );
}

export function FollowingViewRouteStandalone() {
  return <FollowingViewRouteView />;
}

export default function FollowingRoute() {
  return <FollowingViewRouteStandalone />;
}
