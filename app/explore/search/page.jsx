"use client";

import { SearchPageRouteStandalone } from "@/app/next/routing/pages/SearchPageRoute";
import RoutePageShell from "@/app/next/routing/next/RoutePageShell";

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
