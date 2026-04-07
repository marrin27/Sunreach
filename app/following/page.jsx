"use client";

import { FollowingPageRouteStandalone } from "@/app/pages/FollowingPageRoute";
import NextRouteHost from "@/app/next/NextRouteHost";

export default function FollowingRoutePage() {
  return (
    <NextRouteHost>
      <FollowingPageRouteStandalone />
    </NextRouteHost>
  );
}
