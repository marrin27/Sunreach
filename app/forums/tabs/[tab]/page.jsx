"use client";

import { use } from "react";
import { ForumsPageRouteStandalone } from "@/app/pages/ForumsPageRoute";
import RoutePageShell from "@/app/next/RoutePageShell";

export default function ForumsTabRoutePage({ params }) {
  const resolvedParams = use(params);
  const tab = resolvedParams?.tab;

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

export default function ForumsTabRoutePage({ params }) {
  return (
    <Suspense fallback={null}>
      <ForumsTabRoutePageContent params={params} />
    </Suspense>
  );
}
