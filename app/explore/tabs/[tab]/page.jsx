"use client";

import { use } from "react";
import { useRouter } from "next/navigation";
import { ExplorePageRouteStandalone } from "@/app/next/routing/pages/ExplorePageRoute";
import NextRouteHost from "@/app/next/routing/next/NextRouteHost";
import { EXPLORE_PATH } from "@/app/next/routing/helpers/routePaths";
import { buildExploreTabPath } from "@/app/next/routing/helpers/viewRouteHelpers";

export default function ExploreTabRoutePage({ params }) {
  const router = useRouter();
  const routeParams = use(params);
  const tab = routeParams?.tab;

  return (
    <NextRouteHost>
      <ExplorePageRouteStandalone
        pathname={tab ? buildExploreTabPath(tab) : EXPLORE_PATH}
        tab={tab}
        onNavigate={(targetPath) => router.push(targetPath)}
      />
    </NextRouteHost>
  );
}
