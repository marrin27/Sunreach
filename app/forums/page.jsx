"use client";

import { ForumsPageRouteStandalone } from "@/app/next/routing/pages/ForumsPageRoute";
import RoutePageShell from "@/app/next/routing/next/RoutePageShell";
import { FORUMS_PATH } from "@/app/next/routing/helpers/routePaths";

export default function ForumsRoutePage() {
  return (
    <RoutePageShell>
      {({ searchWithPrefix, push }) => (
        <ForumsPageRouteStandalone pathname={FORUMS_PATH} search={searchWithPrefix} onNavigatePath={push} />
      )}
    </RoutePageShell>
  );
}
