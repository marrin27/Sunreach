/**
 * @file Ruta de aplicación para NotificationsPage.
 */
import NotificacionesPage from "@/interfaces/Notifications";
import ScopedPageRoute from "@/application/state/createScopedPageRoute";
import { NOTIFICATIONS_PATH } from "@/shared/routing/routePaths";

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

export function NotificationsPageRouteStandalone({ pathname = NOTIFICATIONS_PATH, tab } = {}) {
  return <NotificationsPageRouteView pathname={pathname} tab={tab} />;
}

export default function NotificationsPageRoute() {
  return <NotificationsPageRouteStandalone />;
}
