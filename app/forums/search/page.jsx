"use client";

import { SearchPageRouteStandalone } from "@/app/next/routing/pages/SearchPageRoute";
import RoutePageShell from "@/app/next/routing/next/RoutePageShell";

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
