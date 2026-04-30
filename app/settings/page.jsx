"use client";

import { useRouter } from "next/navigation";
import { SettingsPageRouteStandalone } from "@/app/next/routing/pages/SettingsPageRoute";
import NextRouteHost from "@/app/next/routing/next/NextRouteHost";
import { buildSettingsPath } from "@/app/next/routing/helpers/viewRouteHelpers";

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
