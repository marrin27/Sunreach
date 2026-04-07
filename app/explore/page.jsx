"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { ExplorePageRouteStandalone } from "@/app/pages/ExplorePageRoute";
import NextRouteHost from "@/app/next/NextRouteHost";

export default function ExploreRoutePage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const tab = searchParams.get("tab") ?? undefined;

  return (
    <NextRouteHost>
      <ExplorePageRouteStandalone
        pathname="/explore"
        tab={tab}
        onNavigate={(targetPath) => router.push(targetPath)}
      />
    </NextRouteHost>
  );
}
