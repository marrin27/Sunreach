/**
 * @file Ruta de aplicación para FollowingPage.
 */
import SiguiendoPage from "../../interfaces/Following";
import ScopedPageRoute from "../state/createScopedPageRoute";
import { useLocation } from "react-router-dom";
import useLegacyRouteHandoff from "../routes/useLegacyRouteHandoff";

export function FollowingPageRouteView() {
  return (
    <ScopedPageRoute
      component={SiguiendoPage}
      pageKey="following"
      scope={{ routeKey: "following" }}
    />
  );
}

export function FollowingPageRouteStandalone() {
  return <FollowingPageRouteView />;
}

export default function FollowingPageRoute() {
  const location = useLocation();
  const { shouldRenderLegacy } = useLegacyRouteHandoff({
    pathname: location.pathname,
    search: location.search,
    enabled: location.pathname === "/following",
  });

  if (!shouldRenderLegacy) {
    return null;
  }

  return <FollowingPageRouteView />;
}
