"use client";

import { use } from "react";
import { useRouter } from "next/navigation";
import { HistoryPageRouteStandalone } from "@/platform/next/routing/pages/HistoryPageRoute";
import NextRouteHost from "@/platform/next/routing/next/NextRouteHost";

export default function HistoryTabRoutePage({ params }) {
  const router = useRouter();
  const routeParams = use(params);
  const tab = routeParams?.tab;

  return (
    <NextRouteHost>
      <HistoryPageRouteStandalone
        pathname={tab ? `/history/tabs/${tab}` : "/history"}
        tab={tab}
        onNavigatePath={(targetPath) => router.push(targetPath)}
      />
    </NextRouteHost>
  );
}
