"use client";

import { FollowingPageRouteStandalone } from "@/platform/next/routing/pages/FollowingPageRoute";
import NextRouteHost from "@/platform/next/routing/next/NextRouteHost";

export default function FollowingRoutePage() {
  return (
    <NextRouteHost>
      <FollowingPageRouteStandalone />
    </NextRouteHost>
  );
}
