"use client";

import { useRouter } from "next/navigation";
import { SettingsPageRouteStandalone } from "../../src/app/pages/SettingsPageRoute";
import NextRouteHost from "../../src/app/next/NextRouteHost";

export default function SettingsRoutePage() {
  const router = useRouter();

  return (
    <NextRouteHost>
      <SettingsPageRouteStandalone
        pathname="/settings"
        onNavigatePath={(targetPath) => router.push(targetPath)}
      />
    </NextRouteHost>
  );
}
