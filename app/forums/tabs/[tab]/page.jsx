"use client";

import { ForumsPageRouteStandalone } from "@/shared/routing/pages/ForumsPageRoute";
import RoutePageShell from "@/shared/routing/next/RoutePageShell";

export default function ForumsTabRoutePage({ params }) {
  const tab = params?.tab;

  return (
    <RoutePageShell>
      {({ searchWithPrefix, push }) => (
        <ForumsPageRouteStandalone
          pathname={tab ? `/forums/tabs/${tab}` : "/forums"}
          search={searchWithPrefix}
          tab={tab}
          onNavigatePath={push}
        />
      )}
    </RoutePageShell>
  );
}
