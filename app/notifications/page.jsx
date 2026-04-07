"use client";

import { useSearchParams } from "next/navigation";
import { NotificationsPageRouteStandalone } from "@/app/pages/NotificationsPageRoute";
import NextRouteHost from "@/app/next/NextRouteHost";

export default function NotificationsRoutePage() {
  const searchParams = useSearchParams();
  const tab = searchParams.get("tab") ?? undefined;

  return (
    <NextRouteHost>
      <NotificationsPageRouteStandalone pathname="/notifications" tab={tab} />
    </NextRouteHost>
  );
}
