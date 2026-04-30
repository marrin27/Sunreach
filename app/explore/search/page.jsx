"use client";

import { SearchPageRouteStandalone } from "@/app/next/routing/pages/SearchPageRoute";
import RoutePageShell from "@/app/next/routing/next/RoutePageShell";
import { buildSearchResultsPath } from "@/app/next/routing/helpers/viewRouteHelpers";

export default function ExploreSearchRoutePage() {
  return (
    <RoutePageShell>
      {({ searchWithPrefix, push }) => (
        <SearchPageRouteStandalone
          scope="explore"
          pathname={buildSearchResultsPath()}
          search={searchWithPrefix}
          onNavigatePath={push}
        />
      )}
    </RoutePageShell>
  );
}
