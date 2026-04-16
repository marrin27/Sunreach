"use client";

import { SearchPageRouteStandalone } from "@/app/pages/SearchPageRoute";
import RoutePageShell from "@/app/next/RoutePageShell";

export default function ExploreSearchRoutePage() {
  return (
    <RoutePageShell>
      {({ searchWithPrefix, push }) => (
        <SearchPageRouteStandalone
          scope="explore"
          pathname="/explore/search"
          search={searchWithPrefix}
          onNavigatePath={push}
        />
      )}
    </RoutePageShell>
  );
}

export default function ExploreSearchRoutePage() {
  return (
    <Suspense fallback={null}>
      <ExploreSearchRoutePageContent />
    </Suspense>
  );
}
