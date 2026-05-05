"use client";

import { use } from "react";
import { useRouter } from "next/navigation";
import { SettingsPageRouteStandalone } from "@/application/pages/SettingsPageRoute";
import NextRouteHost from "@/application/appRouter/shell/NextRouteHost";
import { buildSettingsPath } from "@/application/routing/viewRouteHelpers";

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
