"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { SearchPageRouteStandalone } from "../../../src/app/pages/SearchPageRoute";
import NextRouteHost from "../../../src/app/next/NextRouteHost";

export default function ForumsSearchRoutePage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const search = searchParams.toString();

  return (
    <NextRouteHost>
      <SearchPageRouteStandalone
        scope="forums"
        pathname="/forums/search"
        search={search ? `?${search}` : ""}
        onNavigatePath={(targetPath) => router.push(targetPath)}
      />
    </NextRouteHost>
  );
}
