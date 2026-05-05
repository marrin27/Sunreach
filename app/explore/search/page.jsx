"use client";

import { SearchPageRouteStandalone } from "@/application/pages/SearchPageRoute";
import RoutePageShell from "@/application/appRouter/shell/RoutePageShell";
import { buildSearchResultsPath } from "@/application/routing/viewRouteHelpers";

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
