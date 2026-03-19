import SiguiendoPage from "../../interfaces/Siguiendo";
import { createScopedPageRoute } from "../state/createScopedPageRoute";

export default function FollowingPageRoute() {
  const FollowingRoute = createScopedPageRoute({
    component: SiguiendoPage,
    pageKey: "following",
    scope: { routeKey: "following" },
  });

  return <FollowingRoute />;
}
