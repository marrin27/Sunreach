"use client";

import { use } from "react";
import { TrendPageRouteStandalone } from "@/app/pages/TrendPageRoute";
import RoutePageShell from "@/app/next/RoutePageShell";

export default function ExploreTrendRoutePage({ params }) {
  const resolvedParams = use(params);
  const trendId = resolvedParams?.trendId;

  return (
    <RoutePageShell>
      {({ searchWithPrefix, push }) => (
        <TrendPageRouteStandalone trendId={trendId} search={searchWithPrefix} onNavigatePath={push} />
      )}
    </RoutePageShell>
  );
}

export default function ExploreTrendRoutePage({ params }) {
  return (
    <Suspense fallback={null}>
      <ExploreTrendRoutePageContent params={params} />
    </Suspense>
  );
}
