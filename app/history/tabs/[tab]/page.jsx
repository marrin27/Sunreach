"use client";

import { Suspense, use } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { HistoryPageRouteStandalone } from "@/app/next/routing/pages/HistoryPageRoute";
import NextRouteHost from "@/app/next/routing/next/NextRouteHost";
import { HISTORY_PATH } from "@/app/next/routing/helpers/routePaths";
import { buildHistorialTabPath } from "@/app/next/routing/helpers/viewRouteHelpers";

function HistoryTabRoutePageContent({ params }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const routeParams = use(params);
  const tab = routeParams?.tab;
  const searchText = searchParams.toString();
  const basePath = tab ? buildHistorialTabPath(tab) : HISTORY_PATH;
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
