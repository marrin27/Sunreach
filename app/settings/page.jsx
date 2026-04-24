"use client";

import { useRouter } from "next/navigation";
import { SettingsPageRouteStandalone } from "@/app/next/routing/pages/SettingsPageRoute";
import NextRouteHost from "@/app/next/routing/next/NextRouteHost";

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
