"use client";

import { use } from "react";
import { HomePageRouteStandalone } from "@/app/next/routing/pages/HomePageRoute";
import NextRouteHost from "@/app/next/routing/next/NextRouteHost";
import { HOME_PATH } from "@/app/next/routing/helpers/routePaths";
import { buildHomeFeedPath } from "@/app/next/routing/helpers/viewRouteHelpers";

export default function HomeTabRoutePage({ params }) {
  const routeParams = use(params);
  const tab = routeParams?.tab;

  return (
    <NextRouteHost>
      <HomePageRouteStandalone
        pathname={tab ? buildHomeFeedPath(tab) : HOME_PATH}
        tab={tab}
      />
    </NextRouteHost>
  );
}
