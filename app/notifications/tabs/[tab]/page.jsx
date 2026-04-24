"use client";

import { use } from "react";
import { NotificationsPageRouteStandalone } from "@/platform/next/routing/pages/NotificationsPageRoute";
import NextRouteHost from "@/platform/next/routing/next/NextRouteHost";

export default function NotificationsTabRoutePage({ params }) {
  const routeParams = use(params);
  const tab = routeParams?.tab;

  return (
    <NextRouteHost>
      <NotificationsPageRouteStandalone
        pathname={tab ? `/notifications/tabs/${tab}` : "/notifications"}
        tab={tab}
      />
    </NextRouteHost>
  );
}
