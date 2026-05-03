"use client";

import { use } from "react";
import { NotificationsPageRouteStandalone } from "@/application/pages/NotificationsPageRoute";
import NextRouteHost from "@/application/appRouter/shell/NextRouteHost";
import { NOTIFICATIONS_PATH } from "@/shared/routing/routePaths";
import { buildNotificacionesTabPath } from "@/shared/routing/viewRouteHelpers";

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
