"use client";

import { use } from "react";
import { NotificationsPageRouteStandalone } from "@/app/next/routing/pages/NotificationsPageRoute";
import NextRouteHost from "@/app/next/routing/next/NextRouteHost";
import { NOTIFICATIONS_PATH } from "@/app/next/routing/helpers/routePaths";
import { buildNotificacionesTabPath } from "@/app/next/routing/helpers/viewRouteHelpers";

export default function NotificationsTabRoutePage({ params }) {
  const routeParams = use(params);
  const tab = routeParams?.tab;

  return (
    <NextRouteHost>
      <NotificationsPageRouteStandalone
        pathname={tab ? buildNotificacionesTabPath(tab) : NOTIFICATIONS_PATH}
        tab={tab}
      />
    </NextRouteHost>
  );
}
