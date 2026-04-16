"use client";

import { ForumsPageRouteStandalone } from "@/app/pages/ForumsPageRoute";
import RoutePageShell from "@/app/next/RoutePageShell";

export default function ForumsRoutePage() {
  return (
    <RoutePageShell>
      {({ searchWithPrefix, push }) => (
        <ForumsPageRouteStandalone pathname="/forums" search={searchWithPrefix} onNavigatePath={push} />
      )}
    </RoutePageShell>
  );
}

export default function ForumsRoutePage() {
  return (
    <Suspense fallback={null}>
      <ForumsRoutePageContent />
    </Suspense>
  );
}
