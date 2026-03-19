import HomePage from "../../interfaces/Home";
import { createScopedPageRoute } from "../state/createScopedPageRoute";

export default function HomePageRoute() {
  const HomeRoute = createScopedPageRoute({
    component: HomePage,
    pageKey: "home",
    scope: {
      routeKey: "home",
      initialSelectedPostId: null,
      initialSelectedOpinionId: null,
      initialSelectedNewsId: null,
    },
  });

  return <HomeRoute />;
}
