"use client";

import { Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { ExplorePageRouteStandalone } from "@/app/pages/ExplorePageRoute";
import NextRouteHost from "@/app/next/NextRouteHost";

function ExploreRoutePageContent() {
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

export default function ExploreRoutePage() {
  return (
    <Suspense fallback={null}>
      <ExploreRoutePageContent />
    </Suspense>
  );
}
