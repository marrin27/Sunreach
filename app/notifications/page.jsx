"use client";

import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { NotificationsPageRouteStandalone } from "@/app/pages/NotificationsPageRoute";
import NextRouteHost from "@/app/next/NextRouteHost";

function NotificationsRoutePageContent() {
  const searchParams = useSearchParams();
  const tab = searchParams.get("tab") ?? undefined;

  return (
    <NextRouteHost>
      <NotificationsPageRouteStandalone pathname="/notifications" tab={tab} />
    </NextRouteHost>
  );
}

export default function NotificationsRoutePage() {
  return (
    <Suspense fallback={null}>
      <NotificationsRoutePageContent />
    </Suspense>
  );
}
