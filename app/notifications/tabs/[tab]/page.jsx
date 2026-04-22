"use client";

import { NotificationsPageRouteStandalone } from "@/shared/routing/pages/NotificationsPageRoute";
import NextRouteHost from "@/shared/routing/next/NextRouteHost";

export default function NotificationsTabRoutePage({ params }) {
  const tab = params?.tab;

  return (
    <NextRouteHost>
      <NotificationsPageRouteStandalone
        pathname={tab ? `/notifications/tabs/${tab}` : "/notifications"}
        tab={tab}
      />
    </NextRouteHost>
  );
}
