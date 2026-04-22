"use client";

import { use } from "react";
import { NotificationsPageRouteStandalone } from "@/shared/routing/pages/NotificationsPageRoute";
import NextRouteHost from "@/shared/routing/next/NextRouteHost";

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
