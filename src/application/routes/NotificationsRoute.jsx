/**
 * @file Application route for NotificationsPage.
 */
import NotificationsPage from "@/interfaces/Notifications";
import ScopedViewRoute from "@/application/state/ScopedViewRoute";
import { NOTIFICATIONS_PATH } from "@/application/navigation/paths";

export function NotificationsViewRouteView({ pathname, tab }) {
  return (
    <ScopedViewRoute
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

export function NotificationsViewRouteStandalone({ pathname = NOTIFICATIONS_PATH, tab } = {}) {
  return <NotificationsViewRouteView pathname={pathname} tab={tab} />;
}

export default function NotificationsRoute() {
  return <NotificationsViewRouteStandalone />;
}
