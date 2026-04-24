"use client";

import { use } from "react";
import { HomePageRouteStandalone } from "@/platform/next/routing/pages/HomePageRoute";
import NextRouteHost from "@/platform/next/routing/next/NextRouteHost";

export default function HomeTabRoutePage({ params }) {
  const routeParams = use(params);
  const tab = routeParams?.tab;

  return (
    <NextRouteHost>
      <HomePageRouteStandalone
        pathname={tab ? `/home/tabs/${tab}` : "/home"}
        tab={tab}
      />
    </NextRouteHost>
  );
}
