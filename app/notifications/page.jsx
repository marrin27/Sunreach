"use client";

import { NotificationsPageRouteStandalone } from "@/shared/routing/pages/NotificationsPageRoute";
import RoutePageShell from "@/shared/routing/next/RoutePageShell";

export default function NotificationsRoutePage() {
  return (
    <RoutePageShell>
      {({ searchParams }) => (
        <NotificationsPageRouteStandalone pathname="/notifications" tab={searchParams.get("tab") ?? undefined} />
      )}
    </RoutePageShell>
  );
}
