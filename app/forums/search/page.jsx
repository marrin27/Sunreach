"use client";

import { SearchPageRouteStandalone } from "@/platform/next/routing/pages/SearchPageRoute";
import RoutePageShell from "@/platform/next/routing/next/RoutePageShell";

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
