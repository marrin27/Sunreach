"use client";

import { HomePageRouteStandalone } from "@/application/pages/HomePageRoute";
import NextRouteHost from "@/application/routeShell/NextRouteHost";
import { HOME_PATH } from "@/application/navigation/paths";

export default function HomeRoutePage() {
  return (
    <NextRouteHost>
      <HomePageRouteStandalone pathname={HOME_PATH} />
    </NextRouteHost>
  );
}
