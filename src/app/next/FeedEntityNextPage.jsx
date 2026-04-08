"use client";

import { useCallback } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { FeedDetailPanel, OpinionDetailPanel } from "../../components/feeds";
import { buildProfilePath } from "../routes/viewRouteHelpers";
import NextRouteHost from "./NextRouteHost";
import { appendReturnToQuery } from "../../shared/navigation/nextNavigationContract";

export default function FeedEntityNextPage({ entityType, entity, fallbackBackPath = null }) {
  const pathname = usePathname() ?? "/";
  const searchParams = useSearchParams();
  const router = useRouter();
  const currentPath = `${pathname}${searchParams.toString() ? `?${searchParams.toString()}` : ""}`;

  const handleBack = useCallback(() => {
    if (fallbackBackPath) {
      router.push(fallbackBackPath);
      return;
    }

    router.back();
  }, [fallbackBackPath, router]);

  const handleOpenProfile = useCallback(
    (profile) => {
      if (!profile?.handle) return;
      const profilePath = buildProfilePath(String(profile.handle).replace(/^@+/, ""));
      router.push(appendReturnToQuery(profilePath, currentPath));
    },
    [currentPath, router]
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
