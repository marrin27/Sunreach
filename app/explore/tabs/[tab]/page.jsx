"use client";

import { use } from "react";
import { useRouter } from "next/navigation";
import { ExplorePageRouteStandalone } from "@/application/pages/ExplorePageRoute";
import NextRouteHost from "@/application/appRouter/shell/NextRouteHost";
import { EXPLORE_PATH } from "@/application/routing/routePaths";
import { buildExploreTabPath } from "@/application/routing/viewRouteHelpers";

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
