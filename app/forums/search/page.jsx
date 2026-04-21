"use client";

import { SearchPageRouteStandalone } from "@/shared/routing/pages/SearchPageRoute";
import RoutePageShell from "@/shared/routing/next/RoutePageShell";

export default function ForumsSearchRoutePage() {
  return (
    <RoutePageShell>
      {({ searchWithPrefix, push }) => (
        <SearchPageRouteStandalone
          scope="forums"
          pathname="/forums/search"
          search={searchWithPrefix}
          onNavigatePath={push}
        />
      )}
    </RoutePageShell>
  );
}
