"use client";

import { use } from "react";
import { useRouter } from "next/navigation";
import { SettingsPageRouteStandalone } from "@/platform/next/routing/pages/SettingsPageRoute";
import NextRouteHost from "@/platform/next/routing/next/NextRouteHost";

export default function SettingsSectionRoutePage({ params }) {
  const router = useRouter();
  const routeParams = use(params);
  const section = routeParams?.section;

  return (
    <NextRouteHost>
      <SettingsPageRouteStandalone
        pathname={section ? `/settings/${section}` : "/settings"}
        section={section}
        onNavigatePath={(targetPath) => router.push(targetPath)}
      />
    </NextRouteHost>
  );
}
