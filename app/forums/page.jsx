"use client";

import { ForumsPageRouteStandalone } from "@/app/next/routing/pages/ForumsPageRoute";
import RoutePageShell from "@/app/next/routing/next/RoutePageShell";

export default function ForumsRoutePage() {
  return (
    <RoutePageShell>
      {({ searchWithPrefix, push }) => (
        <ForumsPageRouteStandalone pathname="/forums" search={searchWithPrefix} onNavigatePath={push} />
      )}
    </RoutePageShell>
  );
}
