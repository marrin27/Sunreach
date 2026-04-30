"use client";

import { use } from "react";
import { ForumsPageRouteStandalone } from "@/app/next/routing/pages/ForumsPageRoute";
import RoutePageShell from "@/app/next/routing/next/RoutePageShell";
import { FORUMS_PATH } from "@/app/next/routing/helpers/routePaths";
import { buildForosTabPath } from "@/app/next/routing/helpers/viewRouteHelpers";

export default function ForumsTabRoutePage({ params }) {
  const routeParams = use(params);
  const tab = routeParams?.tab;

  return (
    <RoutePageShell>
      {({ searchWithPrefix, push }) => (
        <ForumsPageRouteStandalone
          pathname={tab ? buildForosTabPath(tab) : FORUMS_PATH}
          search={searchWithPrefix}
          tab={tab}
          onNavigatePath={push}
        />
      )}
    </RoutePageShell>
  );
}
