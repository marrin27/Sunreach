"use client";

import { use } from "react";
import { TrendPageRouteStandalone } from "@/application/pages/TrendPageRoute";
import RoutePageShell from "@/application/appRouter/shell/RoutePageShell";

export default function ExploreTrendRoutePage({ params }) {
  const routeParams = use(params);
  const trendId = routeParams?.trendId;

  return (
    <RoutePageShell>
      {({ searchWithPrefix, push }) => (
        <TrendPageRouteStandalone trendId={trendId} search={searchWithPrefix} onNavigatePath={push} />
      )}
    </RoutePageShell>
  );
}
