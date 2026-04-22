"use client";

import { SearchPageRouteStandalone } from "@/shared/routing/pages/SearchPageRoute";
import RoutePageShell from "@/shared/routing/next/RoutePageShell";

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
