"use client";

import { HomePageRouteStandalone } from "@/shared/routing/pages/HomePageRoute";
import NextRouteHost from "@/shared/routing/next/NextRouteHost";

export default function HomeRoutePage() {
  return (
    <NextRouteHost>
      <HomePageRouteStandalone pathname="/home" />
    </NextRouteHost>
  );
}
