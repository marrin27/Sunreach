"use client";

import { useCallback } from "react";
import { useRouter } from "next/navigation";
import { FeedDetailPanel, OpinionDetailPanel } from "../../components/feeds";
import { buildProfilePath } from "../routes/viewRouteHelpers";
import NextRouteHost from "./NextRouteHost";

export default function FeedEntityNextPage({ entityType, entity, fallbackBackPath = null }) {
  const router = useRouter();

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
      router.push(buildProfilePath(String(profile.handle).replace(/^@+/, "")));
    },
    [router]
  );

  return (
    <NextRouteHost>
      {entityType === "opinion" ? (
        <OpinionDetailPanel opinion={entity} onBack={handleBack} onOpenProfile={handleOpenProfile} />
      ) : (
        <FeedDetailPanel
          item={entity}
          onBack={handleBack}
          onOpenProfile={handleOpenProfile}
          onCreateComment={() => {}}
          onNewsUpdate={() => {}}
          onEditNews={() => {}}
        />
      )}
    </NextRouteHost>
  );
}
