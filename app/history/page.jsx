"use client";

import { Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { HistoryPageRouteStandalone } from "@/application/pages/HistoryPageRoute";
import NextRouteHost from "@/application/appRouter/shell/NextRouteHost";
import { HISTORY_PATH } from "@/application/routing/routePaths";

function HistoryRoutePageContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const searchText = searchParams.toString();
  const pathnameWithSearch = searchText ? `${HISTORY_PATH}?${searchText}` : HISTORY_PATH;

  return (
    <NextRouteHost>
      <HistoryPageRouteStandalone
        pathname={pathnameWithSearch}
        onNavigatePath={(targetPath) => router.push(targetPath)}
      />
    </NextRouteHost>
  );
}

export default function HistoryRoutePage() {
  return (
    <Suspense fallback={null}>
      <HistoryRoutePageContent />
    </Suspense>
  );
}
