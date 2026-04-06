"use client";

import { HomePageRouteStandalone } from "../../src/app/pages/HomePageRoute";
import NextRouteHost from "../../src/app/next/NextRouteHost";

export default function HomeRoutePage() {
  return (
    <NextRouteHost>
      <HomePageRouteStandalone pathname="/home" />
    </NextRouteHost>
  );
}
