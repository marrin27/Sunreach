"use client";

import { SearchPageRouteStandalone } from "@/application/pages/SearchPageRoute";
import RoutePageShell from "@/application/appRouter/shell/RoutePageShell";
import { buildForumsSearchPath } from "@/application/routing/viewRouteHelpers";

export default function ForumsSearchRoutePage() {
  return (
    <RoutePageShell>
      {({ searchWithPrefix, push }) => (
        <SearchPageRouteStandalone
          scope="forums"
          pathname={buildForumsSearchPath()}
          search={searchWithPrefix}
          onNavigatePath={push}
        />
      )}
    </RoutePageShell>
  );
}
