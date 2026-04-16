"use client";

import { Suspense, use } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { ForumsPageRouteStandalone } from "@/app/pages/ForumsPageRoute";
import NextRouteHost from "@/app/next/NextRouteHost";

function ForumsTabRoutePageContent({ params }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const resolvedParams = use(params);
  const tab = resolvedParams?.tab;
  const search = searchParams.toString();

  return (
    <NextRouteHost>
      <ForumsPageRouteStandalone
        pathname={tab ? `/forums/tabs/${tab}` : "/forums"}
        search={search ? `?${search}` : ""}
        tab={tab}
        onNavigatePath={(targetPath) => router.push(targetPath)}
      />
    </NextRouteHost>
  );
}

export default function ForumsTabRoutePage({ params }) {
  return (
    <Suspense fallback={null}>
      <ForumsTabRoutePageContent params={params} />
    </Suspense>
  );
}
