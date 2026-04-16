"use client";

import { Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { SearchPageRouteStandalone } from "@/app/pages/SearchPageRoute";
import NextRouteHost from "@/app/next/NextRouteHost";

function ForumsSearchRoutePageContent() {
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

export default function ForumsSearchRoutePage() {
  return (
    <Suspense fallback={null}>
      <ForumsSearchRoutePageContent />
    </Suspense>
  );
}
