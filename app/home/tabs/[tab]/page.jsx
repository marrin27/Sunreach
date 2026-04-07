"use client";

import { HomePageRouteStandalone } from "@/app/pages/HomePageRoute";
import NextRouteHost from "@/app/next/NextRouteHost";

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
