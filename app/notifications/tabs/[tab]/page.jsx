"use client";

import { use } from "react";
import { NotificationsPageRouteStandalone } from "@/app/pages/NotificationsPageRoute";
import NextRouteHost from "@/app/next/NextRouteHost";

export default function NotificationsTabRoutePage({ params }) {
  const resolvedParams = use(params);
  const tab = resolvedParams?.tab;

  return (
    <NextRouteHost>
      <NotificationsPageRouteStandalone
        pathname={tab ? `/notifications/tabs/${tab}` : "/notifications"}
        tab={tab}
      />
    </NextRouteHost>
  );
}
