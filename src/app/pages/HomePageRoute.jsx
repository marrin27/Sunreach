import HomePage from "../../interfaces/Home";
import createScopedPageRoute from "../state/createScopedPageRoute";

function useHomeRouteConfig() {
  return {
    pageKey: "home",
    scope: {
      routeKey: "home",
      initialSelectedPostId: null,
      initialSelectedOpinionId: null,
      initialSelectedNewsId: null,
    },
    children: <HomePage />,
  };
}

const HomePageRoute = createScopedPageRoute({
  displayName: "HomePageRoute",
  useRouteConfig: useHomeRouteConfig,
});

export default HomePageRoute;
