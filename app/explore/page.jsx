"use client";

import { ExplorePageRouteStandalone } from "@/application/pages/ExplorePageRoute";
import RoutePageShell from "@/application/appRouter/shell/RoutePageShell";
import { EXPLORE_PATH } from "@/application/routing/routePaths";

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
