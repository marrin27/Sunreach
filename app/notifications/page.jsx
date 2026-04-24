"use client";

import { NotificationsPageRouteStandalone } from "@/platform/next/routing/pages/NotificationsPageRoute";
import RoutePageShell from "@/platform/next/routing/next/RoutePageShell";

export default function NotificationsRoutePage() {
  return (
    <RoutePageShell>
      {({ searchParams }) => (
        <NotificationsPageRouteStandalone pathname="/notifications" tab={searchParams.get("tab") ?? undefined} />
      )}
    </RoutePageShell>
  );
}
