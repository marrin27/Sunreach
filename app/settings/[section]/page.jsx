"use client";

import { use } from "react";
import { useRouter } from "next/navigation";
import { SettingsPageRouteStandalone } from "@/app/pages/SettingsPageRoute";
import NextRouteHost from "@/app/next/NextRouteHost";

export default function SettingsSectionRoutePage({ params }) {
  const router = useRouter();
  const resolvedParams = use(params);
  const section = resolvedParams?.section;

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
