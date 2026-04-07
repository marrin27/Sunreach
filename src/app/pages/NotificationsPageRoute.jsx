/**
 * @file Ruta de aplicación para NotificationsPage.
 */
import { useLocation, useParams } from "react-router-dom";
import NotificacionesPage from "../../interfaces/Notifications";
import ScopedPageRoute from "../state/createScopedPageRoute";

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

  return <NotificationsPageRouteView pathname={location.pathname} tab={tab} />;
}
