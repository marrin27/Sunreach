"use client";

import { ExplorePageRouteStandalone } from "@/app/pages/ExplorePageRoute";
import RoutePageShell from "@/app/next/RoutePageShell";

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

export default function ExploreRoutePage() {
  return (
    <Suspense fallback={null}>
      <ExploreRoutePageContent />
    </Suspense>
  );
}
