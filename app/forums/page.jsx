"use client";

import { ForumsPageRouteStandalone } from "@/shared/routing/pages/ForumsPageRoute";
import RoutePageShell from "@/shared/routing/next/RoutePageShell";

export default function ForumsRoutePage() {
  return (
    <RoutePageShell>
      {({ searchWithPrefix, push }) => (
        <ForumsPageRouteStandalone pathname="/forums" search={searchWithPrefix} onNavigatePath={push} />
      )}
    </RoutePageShell>
  );
}
