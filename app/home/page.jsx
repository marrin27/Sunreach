"use client";

import { HomePageRouteStandalone } from "@/app/next/routing/pages/HomePageRoute";
import NextRouteHost from "@/app/next/routing/next/NextRouteHost";
import { HOME_PATH } from "@/app/next/routing/helpers/routePaths";

export default function HomeRoutePage() {
  return (
    <NextRouteHost>
      <HomePageRouteStandalone pathname={HOME_PATH} />
    </NextRouteHost>
  );
}
