"use client";

import { ForumsPageRouteStandalone } from "@/app/pages/ForumsPageRoute";
import RoutePageShell from "@/app/next/RoutePageShell";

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
