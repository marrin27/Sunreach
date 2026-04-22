"use client";

import { ExplorePageRouteStandalone } from "@/shared/routing/pages/ExplorePageRoute";
import RoutePageShell from "@/shared/routing/next/RoutePageShell";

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
