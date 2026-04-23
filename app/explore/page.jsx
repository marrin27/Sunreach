"use client";

import { ExplorePageRouteStandalone } from "@/platform/next/routing/pages/ExplorePageRoute";
import RoutePageShell from "@/platform/next/routing/next/RoutePageShell";

export default function ExploreRoutePage() {
  return (
    <RoutePageShell>
      {({ searchParams, push }) => (
        <ExplorePageRouteStandalone
          pathname="/explore"
          tab={searchParams.get("tab") ?? undefined}
          onNavigate={push}
        />
      )}
    </RoutePageShell>
  );
}
