"use client";

import { use } from "react";
import { useRouter } from "next/navigation";
import { ExplorePageRouteStandalone } from "@/app/pages/ExplorePageRoute";
import NextRouteHost from "@/app/next/NextRouteHost";

export default function ExploreTabRoutePage({ params }) {
  const router = useRouter();
  const resolvedParams = use(params);
  const tab = resolvedParams?.tab;

  return (
    <NextRouteHost>
      <ExplorePageRouteStandalone
        pathname={tab ? `/explore/tabs/${tab}` : "/explore"}
        tab={tab}
        onNavigate={(targetPath) => router.push(targetPath)}
      />
    </NextRouteHost>
  );
}
