/**
 * @file Ruta de aplicación para NotificationsPage.
 */
import NotificationsPage from "@/interfaces/Notifications";
import ScopedPageRoute from "@/application/state/createScopedPageRoute";
import { NOTIFICATIONS_PATH } from "@/application/routing/routePaths";

export function NotificationsPageRouteView({ pathname, tab }) {
  return (
    <ScopedPageRoute
      component={NotificationsPage}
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
