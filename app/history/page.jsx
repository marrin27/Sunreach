"use client";

import { useRouter } from "next/navigation";
import { HistoryPageRouteStandalone } from "@/platform/next/routing/pages/HistoryPageRoute";
import NextRouteHost from "@/platform/next/routing/next/NextRouteHost";

export default function HistoryRoutePage() {
  const router = useRouter();

  return (
    <NextRouteHost>
      <HistoryPageRouteStandalone
        pathname="/history"
        onNavigatePath={(targetPath) => router.push(targetPath)}
      />
    </NextRouteHost>
  );
}
