"use client";

import { useCallback, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { FeedMediaViewer } from "../../components/feeds/media/FeedMediaViewer";
import { buildProfilePath } from "../routes/viewRouteHelpers";
import NextRouteHost from "./NextRouteHost";
import { navigateBackOrPush } from "./navigationBack";

export default function FeedMediaNextPage({
  entity,
  mediaItems,
  initialActiveIndex,
  returnPath,
}) {
  const router = useRouter();
  const [activeIndex, setActiveIndex] = useState(initialActiveIndex);

  const handleClose = useCallback(() => {
    navigateBackOrPush(router, returnPath ?? "/home");
  }, [returnPath, router]);

  const handleOpenProfile = useCallback(
    (profile) => {
      if (!profile?.handle) return;
      const profilePath = buildProfilePath(String(profile.handle).replace(/^@+/, ""));
      router.push(profilePath);
    },
    [router]
  );

  const activeMediaItem = useMemo(() => {
    if (!Array.isArray(mediaItems) || !mediaItems.length) return null;
    return mediaItems[activeIndex] ?? mediaItems[0] ?? null;
  }, [activeIndex, mediaItems]);

  const handleNext = useCallback(() => {
    setActiveIndex((prev) => (prev + 1) % mediaItems.length);
  }, [mediaItems.length]);

  const handlePrevious = useCallback(() => {
    setActiveIndex((prev) => (prev - 1 + mediaItems.length) % mediaItems.length);
  }, [mediaItems.length]);

  return (
    <NextRouteHost>
      <FeedMediaViewer
        item={entity}
        mediaItems={mediaItems}
        activeIndex={activeIndex}
        totalMediaCount={mediaItems.length}
        onClose={handleClose}
        onNext={handleNext}
        onPrevious={handlePrevious}
        onOpenProfile={handleOpenProfile}
        onSelectMedia={(payload) => {
          const nextIndex = mediaItems.findIndex((mediaItem) => mediaItem.id === payload?.id);
          if (nextIndex >= 0) {
            setActiveIndex(nextIndex);
          }
        }}
        activeMediaState={
          activeMediaItem
            ? {
                id: activeMediaItem.id,
                origin: activeMediaItem.origin ?? "news",
                localIndex: activeMediaItem.localIndex ?? 0,
                pageId: activeMediaItem.pageId ?? null,
                pageIndex: Number.isFinite(activeMediaItem.pageIndex) ? activeMediaItem.pageIndex : null,
              }
            : null
        }
      />
    </NextRouteHost>
  );
}
