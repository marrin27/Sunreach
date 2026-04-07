/**
 * @file Ruta de aplicación para NotificationsPage.
 */
import { useLocation, useParams } from "react-router-dom";
import NotificacionesPage from "../../interfaces/Notifications";
import ScopedPageRoute from "../state/createScopedPageRoute";
import useLegacyRouteHandoff from "../routes/useLegacyRouteHandoff";

export function NotificationsPageRouteView({ pathname, tab }) {
  return (
    <ScopedPageRoute
      component={NotificacionesPage}
      pageKey="notifications"
      providerKey={() => pathname}
      scope={{
        routeKey: "notifications",
        initialActiveTab: tab,
      }}
    />
  );
}

export function NotificationsPageRouteStandalone({ pathname = "/notifications", tab } = {}) {
  return <NotificationsPageRouteView pathname={pathname} tab={tab} />;
}

export default function NotificationsPageRoute() {
  const { tab } = useParams();
  const location = useLocation();
  const { shouldRenderLegacy } = useLegacyRouteHandoff({
    pathname: location.pathname,
    search: location.search,
    enabled: location.pathname === "/notifications" && !tab,
  });

  if (!shouldRenderLegacy) {
    return null;
  }

  return <NotificationsPageRouteView pathname={location.pathname} tab={tab} />;
}
