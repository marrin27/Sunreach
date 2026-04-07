"use client";

import { useRouter } from "next/navigation";
import { SettingsPageRouteStandalone } from "../../../../src/app/pages/SettingsPageRoute";
import NextRouteHost from "../../../../src/app/next/NextRouteHost";

export default function SettingsSectionRoutePage({ params }) {
  const router = useRouter();
  const section = params?.section;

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
