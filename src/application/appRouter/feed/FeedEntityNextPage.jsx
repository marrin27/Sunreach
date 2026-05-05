"use client";

import { useCallback } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { FeedDetailPanel, OpinionDetailPanel } from "@/components/feeds";
import NextRouteHost from "../shell/NextRouteHost";
import { buildProfileNavigationPath } from "../profile/profileNavigation";
import { HOME_PATH } from "@/application/routing/routePaths";

export default function FeedEntityNextPage({ entityType, entity, fallbackBackPath = null }) {
  const router = useRouter();
  const pathname = usePathname() ?? "";
  const searchParams = useSearchParams();

  const handleBack = useCallback(() => {
    router.replace(fallbackBackPath ?? HOME_PATH);
  }, [fallbackBackPath, router]);

  const handleOpenProfile = useCallback(
    (profile) => {
      const searchText = searchParams?.toString?.() ?? "";
      const currentPath = `${pathname}${searchText ? `?${searchText}` : ""}`;
      const profilePath = buildProfileNavigationPath(profile, {
        currentPath,
        fallbackPath: fallbackBackPath ?? HOME_PATH,
      });
      if (!profilePath) return;
      router.push(profilePath);
    },
    [fallbackBackPath, pathname, router, searchParams]
  );

  return (
    <NextRouteHost>
      {entityType === "opinion" ? (
        <OpinionDetailPanel opinion={entity} onBack={handleBack} onOpenProfile={handleOpenProfile} disableRouteShell={false} />
      ) : (
        <FeedDetailPanel
          item={entity}
          onBack={handleBack}
          onOpenProfile={handleOpenProfile}
          onCreateComment={() => {}}
          onNewsUpdate={() => {}}
          onEditNews={() => {}}
          disableRouteShell={false}
        />
      )}
    </NextRouteHost>
  );
}
