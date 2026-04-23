"use client";

import { ExplorePageRouteStandalone } from "@/app/next/routing/pages/ExplorePageRoute";
import RoutePageShell from "@/app/next/routing/next/RoutePageShell";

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
