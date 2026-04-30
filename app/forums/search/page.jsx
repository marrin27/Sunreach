"use client";

import { SearchPageRouteStandalone } from "@/app/next/routing/pages/SearchPageRoute";
import RoutePageShell from "@/app/next/routing/next/RoutePageShell";
import { buildForumsSearchPath } from "@/app/next/routing/helpers/viewRouteHelpers";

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
