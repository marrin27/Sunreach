"use client";

import { NotificationsPageRouteStandalone } from "@/app/pages/NotificationsPageRoute";
import RoutePageShell from "@/app/next/RoutePageShell";

export default function NotificationsRoutePage() {
  return (
    <RoutePageShell>
      {({ searchParams }) => (
        <NotificationsPageRouteStandalone pathname="/notifications" tab={searchParams.get("tab") ?? undefined} />
      )}
    </RoutePageShell>
  );
}
