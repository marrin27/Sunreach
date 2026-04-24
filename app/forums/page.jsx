"use client";

import { ForumsPageRouteStandalone } from "@/platform/next/routing/pages/ForumsPageRoute";
import RoutePageShell from "@/platform/next/routing/next/RoutePageShell";

export default function ForumsRoutePage() {
  return (
    <RoutePageShell>
      {({ searchWithPrefix, push }) => (
        <ForumsPageRouteStandalone pathname="/forums" search={searchWithPrefix} onNavigatePath={push} />
      )}
    </RoutePageShell>
  );
}
