import SiguiendoPage from "../../interfaces/Siguiendo";
import createScopedPageRoute from "../state/createScopedPageRoute";

function useFollowingRouteConfig() {
  return {
    pageKey: "following",
    scope: {
      routeKey: "following",
    },
    children: <SiguiendoPage />,
  };
}

const FollowingPageRoute = createScopedPageRoute({
  displayName: "FollowingPageRoute",
  useRouteConfig: useFollowingRouteConfig,
});

export default FollowingPageRoute;
