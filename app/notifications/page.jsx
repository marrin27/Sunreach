"use client";

import { NotificationsPageRouteStandalone } from "@/app/next/routing/pages/NotificationsPageRoute";
import RoutePageShell from "@/app/next/routing/next/RoutePageShell";
import { NOTIFICATIONS_PATH } from "@/app/next/routing/helpers/routePaths";

export default function NotificationsRoutePage() {
  return (
    <RoutePageShell>
      {({ searchParams }) => (
        <NotificationsPageRouteStandalone pathname={NOTIFICATIONS_PATH} tab={searchParams.get("tab") ?? undefined} />
      )}
    </RoutePageShell>
  );
}
