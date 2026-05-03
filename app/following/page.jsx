"use client";

import { FollowingPageRouteStandalone } from "@/application/pages/FollowingPageRoute";
import NextRouteHost from "@/application/appRouter/shell/NextRouteHost";

export default function FollowingRoutePage() {
  return (
    <NextRouteHost>
      <FollowingPageRouteStandalone />
    </NextRouteHost>
  );
}
