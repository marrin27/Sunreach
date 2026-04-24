"use client";

import { FollowingPageRouteStandalone } from "@/app/next/routing/pages/FollowingPageRoute";
import NextRouteHost from "@/app/next/routing/next/NextRouteHost";

export default function FollowingRoutePage() {
  return (
    <NextRouteHost>
      <FollowingPageRouteStandalone />
    </NextRouteHost>
  );
}
