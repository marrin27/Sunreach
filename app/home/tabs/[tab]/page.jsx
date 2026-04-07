"use client";

import { use } from "react";
import { HomePageRouteStandalone } from "@/app/pages/HomePageRoute";
import NextRouteHost from "@/app/next/NextRouteHost";

export default function HomeTabRoutePage({ params }) {
  const resolvedParams = use(params);
  const tab = resolvedParams?.tab;

  return (
    <NextRouteHost>
      <HomePageRouteStandalone
        pathname={tab ? `/home/tabs/${tab}` : "/home"}
        tab={tab}
      />
    </NextRouteHost>
  );
}
