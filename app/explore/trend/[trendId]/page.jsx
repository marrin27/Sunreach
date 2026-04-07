"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { TrendPageRouteStandalone } from "../../../../../src/app/pages/TrendPageRoute";
import NextRouteHost from "../../../../../src/app/next/NextRouteHost";

export default function ExploreTrendRoutePage({ params }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const trendId = params?.trendId;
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
