"use client";

import { use } from "react";
import { HomePageRouteStandalone } from "@/application/pages/HomePageRoute";
import NextRouteHost from "@/application/appRouter/shell/NextRouteHost";
import { HOME_PATH } from "@/application/routing/routePaths";
import { buildHomeFeedPath } from "@/application/routing/viewRouteHelpers";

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
