"use client";

import { ForumsPageRouteStandalone } from "@/application/pages/ForumsPageRoute";
import RoutePageShell from "@/application/appRouter/shell/RoutePageShell";
import { FORUMS_PATH } from "@/application/routing/routePaths";

export default function ForumsRoutePage() {
  return (
    <RoutePageShell>
      {({ searchWithPrefix, push }) => (
        <ForumsPageRouteStandalone pathname={FORUMS_PATH} search={searchWithPrefix} onNavigatePath={push} />
      )}
    </RoutePageShell>
  );
}
