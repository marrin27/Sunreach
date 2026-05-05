"use client";

import { NotificationsPageRouteStandalone } from "@/application/pages/NotificationsPageRoute";
import RoutePageShell from "@/application/appRouter/shell/RoutePageShell";
import { NOTIFICATIONS_PATH } from "@/application/routing/routePaths";

export default function NotificationsRoutePage() {
  return (
    <RoutePageShell>
      {({ searchParams }) => (
        <NotificationsPageRouteStandalone pathname={NOTIFICATIONS_PATH} tab={searchParams.get("tab") ?? undefined} />
      )}
    </RoutePageShell>
  );
}
