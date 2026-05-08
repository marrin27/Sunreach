"use client";

import { FollowingPageRouteStandalone } from "@/application/pages/FollowingPageRoute";
import NextRouteHost from "@/application/routeShell/NextRouteHost";

export default function FollowingRoutePage() {
  return (
    <NextRouteHost>
      <FollowingPageRouteStandalone />
    </NextRouteHost>
  );
}
