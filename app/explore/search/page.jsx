"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { SearchPageRouteStandalone } from "@/app/pages/SearchPageRoute";
import NextRouteHost from "@/app/next/NextRouteHost";

export default function ExploreSearchRoutePage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const search = searchParams.toString();

  return (
    <NextRouteHost>
      <SearchPageRouteStandalone
        scope="explore"
        pathname="/explore/search"
        search={search ? `?${search}` : ""}
        onNavigatePath={(targetPath) => router.push(targetPath)}
      />
    </NextRouteHost>
  );
}
