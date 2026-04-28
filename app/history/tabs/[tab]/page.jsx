"use client";

import { Suspense, use } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { HistoryPageRouteStandalone } from "@/app/next/routing/pages/HistoryPageRoute";
import NextRouteHost from "@/app/next/routing/next/NextRouteHost";

function HistoryTabRoutePageContent({ params }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const routeParams = use(params);
  const tab = routeParams?.tab;
  const searchText = searchParams.toString();
  const basePath = tab ? `/history/tabs/${tab}` : "/history";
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
