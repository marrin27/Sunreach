"use client";

import { HomePageRouteStandalone } from "@/shared/routing/pages/HomePageRoute";
import NextRouteHost from "@/shared/routing/next/NextRouteHost";

export default function HomeTabRoutePage({ params }) {
  const tab = params?.tab;

  return (
    <NextRouteHost>
      <HomePageRouteStandalone
        pathname={tab ? `/home/tabs/${tab}` : "/home"}
        tab={tab}
      />
    </NextRouteHost>
  );
}
