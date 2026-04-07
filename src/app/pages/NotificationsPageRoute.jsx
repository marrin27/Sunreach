/**
 * @file Ruta de aplicación para NotificationsPage.
 */
import NotificacionesPage from "../../interfaces/Notifications";
import ScopedPageRoute from "../state/createScopedPageRoute";
import useLegacyRouteHandoff from "../routes/useLegacyRouteHandoff";

export function NotificationsPageRouteView({ pathname, tab }) {
export function NotificationsPageRouteView({ pathname, tab }) {
  return (
    <ScopedPageRoute
      component={NotificacionesPage}
      pageKey="notifications"
      providerKey={() => pathname}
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
  return <NotificationsPageRouteStandalone />;
}
