"use client";

import { use } from "react";
import { useRouter } from "next/navigation";
import { HistoryPageRouteStandalone } from "@/app/pages/HistoryPageRoute";
import NextRouteHost from "@/app/next/NextRouteHost";

export default function HistoryTabRoutePage({ params }) {
  const router = useRouter();
  const resolvedParams = use(params);
  const tab = resolvedParams?.tab;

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
