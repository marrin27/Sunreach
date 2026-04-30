"use client";

import { use } from "react";
import { useRouter } from "next/navigation";
import { SettingsPageRouteStandalone } from "@/app/next/routing/pages/SettingsPageRoute";
import NextRouteHost from "@/app/next/routing/next/NextRouteHost";
import { buildSettingsPath } from "@/app/next/routing/helpers/viewRouteHelpers";

export default function SettingsSectionRoutePage({ params }) {
  const router = useRouter();
  const routeParams = use(params);
  const section = routeParams?.section;

  return (
    <NextRouteHost>
      <SettingsPageRouteStandalone
        pathname={buildSettingsPath(section)}
        section={section}
        onNavigatePath={(targetPath) => router.push(targetPath)}
      />
    </NextRouteHost>
  );
}
