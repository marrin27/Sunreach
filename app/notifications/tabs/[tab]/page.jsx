"use client";

import { use } from "react";
import { NotificationsPageRouteStandalone } from "@/app/next/routing/pages/NotificationsPageRoute";
import NextRouteHost from "@/app/next/routing/next/NextRouteHost";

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
