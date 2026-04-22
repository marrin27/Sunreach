"use client";

import { FollowingPageRouteStandalone } from "@/shared/routing/pages/FollowingPageRoute";
import NextRouteHost from "@/shared/routing/next/NextRouteHost";

export default function FollowingRoutePage() {
  return (
    <NextRouteHost>
      <FollowingPageRouteStandalone />
    </NextRouteHost>
  );
}
