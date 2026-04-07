"use client";

import { HomePageRouteStandalone } from "@/app/pages/HomePageRoute";
import NextRouteHost from "@/app/next/NextRouteHost";

export default function HomeRoutePage() {
  return (
    <NextRouteHost>
      <HomePageRouteStandalone pathname="/home" />
    </NextRouteHost>
  );
}
