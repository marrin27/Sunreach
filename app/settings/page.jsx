"use client";

import { useRouter } from "next/navigation";
import { SettingsPageRouteStandalone } from "@/application/pages/SettingsPageRoute";
import NextRouteHost from "@/application/appRouter/shell/NextRouteHost";
import { buildSettingsPath } from "@/application/routing/viewRouteHelpers";

export default function SettingsRoutePage() {
  const router = useRouter();

  return (
    <NextRouteHost>
      <SettingsPageRouteStandalone
        pathname={buildSettingsPath()}
        onNavigatePath={(targetPath) => router.push(targetPath)}
      />
    </NextRouteHost>
  );
}
