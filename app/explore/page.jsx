"use client";

import { ExplorePageRouteStandalone } from "@/app/next/routing/pages/ExplorePageRoute";
import RoutePageShell from "@/app/next/routing/next/RoutePageShell";
import { EXPLORE_PATH } from "@/app/next/routing/helpers/routePaths";

export default function ExploreRoutePage() {
  return (
    <RoutePageShell>
      {({ searchParams, push }) => (
        <ExplorePageRouteStandalone
          pathname={EXPLORE_PATH}
          tab={searchParams.get("tab") ?? undefined}
          onNavigate={push}
        />
      )}
    </RoutePageShell>
  );
}
