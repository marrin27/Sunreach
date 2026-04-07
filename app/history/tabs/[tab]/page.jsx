"use client";

import { useRouter } from "next/navigation";
import { HistoryPageRouteStandalone } from "../../../../../src/app/pages/HistoryPageRoute";
import NextRouteHost from "../../../../../src/app/next/NextRouteHost";

export default function HistoryTabRoutePage({ params }) {
  const router = useRouter();
  const tab = params?.tab;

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
