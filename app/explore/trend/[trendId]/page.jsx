"use client";

import { TrendPageRouteStandalone } from "@/app/pages/TrendPageRoute";
import RoutePageShell from "@/app/next/RoutePageShell";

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
