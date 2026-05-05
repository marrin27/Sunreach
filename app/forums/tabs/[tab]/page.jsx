"use client";

import { use } from "react";
import { ForumsPageRouteStandalone } from "@/application/pages/ForumsPageRoute";
import RoutePageShell from "@/application/appRouter/shell/RoutePageShell";
import { FORUMS_PATH } from "@/application/routing/routePaths";
import { buildForumsTabPath } from "@/application/routing/viewRouteHelpers";

export default function ForumsTabRoutePage({ params }) {
  const routeParams = use(params);
  const tab = routeParams?.tab;

  return (
    <RoutePageShell>
      {({ searchWithPrefix, push }) => (
        <ForumsPageRouteStandalone
          pathname={tab ? buildForumsTabPath(tab) : FORUMS_PATH}
          search={searchWithPrefix}
          tab={tab}
          onNavigatePath={push}
        />
      )}
    </RoutePageShell>
  );
}
