"use client";

import { Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { ForumsPageRouteStandalone } from "@/app/pages/ForumsPageRoute";
import NextRouteHost from "@/app/next/NextRouteHost";

function ForumsRoutePageContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const search = searchParams.toString();

  return (
    <NextRouteHost>
      <ForumsPageRouteStandalone
        pathname="/forums"
        search={search ? `?${search}` : ""}
        onNavigatePath={(targetPath) => router.push(targetPath)}
      />
    </NextRouteHost>
  );
}

export default function ForumsRoutePage() {
  return (
    <Suspense fallback={null}>
      <ForumsRoutePageContent />
    </Suspense>
  );
}
