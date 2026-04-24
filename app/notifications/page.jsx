"use client";

import { NotificationsPageRouteStandalone } from "@/app/next/routing/pages/NotificationsPageRoute";
import RoutePageShell from "@/app/next/routing/next/RoutePageShell";

export default function NotificationsRoutePage() {
  return (
    <RoutePageShell>
      {({ searchParams }) => (
        <NotificationsPageRouteStandalone pathname="/notifications" tab={searchParams.get("tab") ?? undefined} />
      )}
    </RoutePageShell>
  );
}
