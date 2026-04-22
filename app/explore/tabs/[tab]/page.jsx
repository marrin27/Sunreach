"use client";

import { useRouter } from "next/navigation";
import { ExplorePageRouteStandalone } from "@/shared/routing/pages/ExplorePageRoute";
import NextRouteHost from "@/shared/routing/next/NextRouteHost";

export default function ExploreTabRoutePage({ params }) {
  const router = useRouter();
  const tab = params?.tab;

  return (
    <NextRouteHost>
      <ExplorePageRouteStandalone
        pathname={tab ? `/explore/tabs/${tab}` : "/explore"}
        tab={tab}
        onNavigate={(targetPath) => router.push(targetPath)}
      />
    </NextRouteHost>
  );
}
