"use client";

import { Suspense, use } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { HistoryPageRouteStandalone } from "@/application/pages/HistoryPageRoute";
import NextRouteHost from "@/application/appRouter/shell/NextRouteHost";
import { HISTORY_PATH } from "@/application/routing/routePaths";
import { buildHistoryTabPath } from "@/application/routing/viewRouteHelpers";

function HistoryTabRoutePageContent({ params }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const routeParams = use(params);
  const tab = routeParams?.tab;
  const searchText = searchParams.toString();
  const basePath = tab ? buildHistoryTabPath(tab) : HISTORY_PATH;
  const pathnameWithSearch = searchText ? `${basePath}?${searchText}` : basePath;

  return (
    <NextRouteHost>
      <HistoryPageRouteStandalone
        pathname={pathnameWithSearch}
        tab={tab}
        onNavigatePath={(targetPath) => router.push(targetPath)}
      />
    </NextRouteHost>
  );
}

export default function HistoryTabRoutePage({ params }) {
  return (
    <Suspense fallback={null}>
      <HistoryTabRoutePageContent params={params} />
    </Suspense>
  );
}
