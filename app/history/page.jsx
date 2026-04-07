"use client";

import { useRouter } from "next/navigation";
import { HistoryPageRouteStandalone } from "../../src/app/pages/HistoryPageRoute";
import NextRouteHost from "../../src/app/next/NextRouteHost";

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
