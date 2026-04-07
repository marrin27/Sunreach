"use client";

import { FollowingPageRouteStandalone } from "../../src/app/pages/FollowingPageRoute";
import NextRouteHost from "../../src/app/next/NextRouteHost";

export default function FollowingRoutePage() {
  return (
    <NextRouteHost>
      <FollowingPageRouteStandalone />
    </NextRouteHost>
  );
}
