"use client";

import { useCallback } from "react";
import { useRouter } from "next/navigation";
import { FeedDetailPanel, OpinionDetailPanel } from "../../components/feeds";
import { buildProfilePath } from "../routes/viewRouteHelpers";
import NextRouteHost from "./NextRouteHost";
import { navigateBackOrPush } from "./navigationBack";

export default function FeedEntityNextPage({ entityType, entity, fallbackBackPath = null }) {
  const router = useRouter();

  const handleBack = useCallback(() => {
    navigateBackOrPush(router, fallbackBackPath ?? "/home");
  }, [fallbackBackPath, router]);

  const handleOpenProfile = useCallback(
    (profile) => {
      if (!profile?.handle) return;
      const profilePath = buildProfilePath(String(profile.handle).replace(/^@+/, ""));
      router.push(profilePath);
    },
    [router]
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
