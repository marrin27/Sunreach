"use client";

import { use } from "react";
import { HomePageRouteStandalone } from "@/application/pages/HomePageRoute";
import NextRouteHost from "@/application/appRouter/shell/NextRouteHost";
import { HOME_PATH } from "@/application/navigation/paths";
import { buildHomeFeedPath } from "@/application/navigation/viewPaths";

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
