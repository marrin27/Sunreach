"use client";

import { TrendPageRouteStandalone } from "@/shared/routing/pages/TrendPageRoute";
import RoutePageShell from "@/shared/routing/next/RoutePageShell";

export default function ExploreTrendRoutePage({ params }) {
  const trendId = params?.trendId;

  return (
    <RoutePageShell>
      {({ searchWithPrefix, push }) => (
        <TrendPageRouteStandalone trendId={trendId} search={searchWithPrefix} onNavigatePath={push} />
      )}
    </RoutePageShell>
  );
}
