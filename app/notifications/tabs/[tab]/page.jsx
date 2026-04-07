"use client";

import { NotificationsPageRouteStandalone } from "@/app/pages/NotificationsPageRoute";
import NextRouteHost from "@/app/next/NextRouteHost";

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
