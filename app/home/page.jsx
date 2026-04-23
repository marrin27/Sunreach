"use client";

import { HomePageRouteStandalone } from "@/platform/next/routing/pages/HomePageRoute";
import NextRouteHost from "@/platform/next/routing/next/NextRouteHost";

export default function HomeRoutePage() {
  return (
    <NextRouteHost>
      <HomePageRouteStandalone pathname="/home" />
    </NextRouteHost>
  );
}
