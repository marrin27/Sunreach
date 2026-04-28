"use client";

import { HomePageRouteStandalone } from "@/app/next/routing/pages/HomePageRoute";
import NextRouteHost from "@/app/next/routing/next/NextRouteHost";

export default function HomeRoutePage() {
  return (
    <NextRouteHost>
      <HomePageRouteStandalone pathname="/home" />
    </NextRouteHost>
  );
}
