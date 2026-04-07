"use client";

import { use } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { TrendPageRouteStandalone } from "@/app/pages/TrendPageRoute";
import NextRouteHost from "@/app/next/NextRouteHost";

export default function ExploreTrendRoutePage({ params }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const resolvedParams = use(params);
  const trendId = resolvedParams?.trendId;
  const search = searchParams.toString();

  return (
    <NextRouteHost>
      <TrendPageRouteStandalone
        trendId={trendId}
        search={search ? `?${search}` : ""}
        onNavigatePath={(targetPath) => router.push(targetPath)}
      />
    </NextRouteHost>
  );
}
