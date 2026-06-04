import { useCallback, useEffect, useMemo, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { FeedMediaViewer } from "@/components/feeds/media/FeedMediaViewer";
import NewsDetailPanel from "@/components/feeds/news/NewsDetailPanel";
import OpinionDetailPanel from "@/components/feeds/opinion/detailPanel/OpinionDetailPanel";
import FeedRouteService from "@/features/feeds/routing/feedRouteService";
import { logFeedDebug } from "@/features/feeds/routing/feedDebug";
import BrowserRouteHost from "@/application/routeShell/BrowserRouteHost";
import { buildProfileNavigationPath } from "@/application/routeAdapters/profile/profileNavigation";
import { HOME_PATH } from "@/application/navigation/paths";

/**
 * FeedMediaBrowserPage component.
 *
 * Renders the media viewer route for a feed entity, handling navigation,
 * active media index, profile opening, and safe closing paths.
 *
 * @param {Object} props - Component props.
 * @param {string} [props.entityType="news"] - Entity type, usually "news" or "opinion".
 * @param {Object} props.entity - Feed entity data.
 * @param {Array<Object>} props.mediaItems - Media items to display.
 * @param {number} props.initialActiveIndex - Initial media item index.
 * @param {string} [props.returnPath] - Return path after closing media.
 * @param {string} [props.search=""] - Search query string to preserve.
 * @returns {import("react").ReactElement} The feed media route page.
 */
export default function FeedMediaBrowserPage({
  entityType = "news",
  entity,
  mediaItems,
  initialActiveIndex,
  returnPath,
  search = "",
}) {
  const navigate = useNavigate();
  const location = useLocation();
  const pathname = location.pathname ?? "";
  const [activeIndex, setActiveIndex] = useState(initialActiveIndex);
  const normalizedSearch = String(search ?? "");
  const searchWithPrefix = normalizedSearch
    ? normalizedSearch.startsWith("?")
      ? normalizedSearch
      : `?${normalizedSearch}`
    : "";

  const handleClose = useCallback(() => {
    logFeedDebug("media-next-page", "close", {
      pathname,
      returnPath: returnPath ?? HOME_PATH,
      activeIndex,
      activeMediaId: mediaItems?.[activeIndex]?.id ?? null,
    });
    navigate(returnPath ?? HOME_PATH, { replace: true });
  }, [activeIndex, mediaItems, navigate, pathname, returnPath]);

  const handleOpenProfile = useCallback(
    (profile) => {
      const currentPath = `${pathname}${searchWithPrefix}`;
      const profilePath = buildProfileNavigationPath(profile, {
        currentPath,
        fallbackPath: returnPath ?? HOME_PATH,
      });
      if (!profilePath) return;
      navigate(profilePath);
    },
    [navigate, pathname, returnPath, searchWithPrefix]
  );

  const activeMediaItem = useMemo(() => {
    if (!Array.isArray(mediaItems) || !mediaItems.length) return null;
    return mediaItems[activeIndex] ?? mediaItems[0] ?? null;
  }, [activeIndex, mediaItems]);

  const detailPanelComponent = entityType === "opinion" ? OpinionDetailPanel : NewsDetailPanel;
  const detailPanelProps = entityType === "opinion" ? { opinion: entity } : { news: entity };
  const currentRouteMediaId = useMemo(() => {
    const parsedRoute = FeedRouteService.parseDetailPath(pathname || "");
    return parsedRoute?.params?.mediaId ?? null;
  }, [pathname]);

  const navigateToMediaPath = useCallback(
    (nextMediaItem) => {
      if (!nextMediaItem?.id) return;
      const currentBasePath = pathname || returnPath || HOME_PATH;
      const nextPath = FeedRouteService.buildMediaPathFromDetailPath(
        currentBasePath,
        nextMediaItem.id,
        nextMediaItem.type ?? "photo"
      );
      const nextPathWithQuery = searchWithPrefix ? `${nextPath}${searchWithPrefix}` : nextPath;
      logFeedDebug("media-next-page", "navigateToMediaPath", {
        pathname,
        currentBasePath,
        nextPathWithQuery,
        selectedMediaId: nextMediaItem.id,
      });
      navigate(nextPathWithQuery, { replace: true });
    },
    [navigate, pathname, returnPath, searchWithPrefix]
  );

  const handleNext = useCallback(() => {
    if (!mediaItems.length) return;
    setActiveIndex((prev) => (prev + 1) % mediaItems.length);
  }, [mediaItems]);

  const handlePrevious = useCallback(() => {
    if (!mediaItems.length) return;
    setActiveIndex((prev) => (prev - 1 + mediaItems.length) % mediaItems.length);
  }, [mediaItems]);

  useEffect(() => {
    if (!mediaItems.length) return;
    const activeMedia = mediaItems[activeIndex] ?? null;
    if (!activeMedia?.id) return;
    if (String(activeMedia.id) === String(currentRouteMediaId ?? "")) {
      logFeedDebug("media-next-page", "syncRouteMediaId:already-synced", {
        pathname,
        activeIndex,
        activeMediaId: activeMedia.id,
        currentRouteMediaId,
      });
      return;
    }
    logFeedDebug("media-next-page", "syncRouteMediaId", {
      pathname,
      activeIndex,
      activeMediaId: activeMedia.id,
      currentRouteMediaId,
    });
    navigateToMediaPath(activeMedia);
  }, [activeIndex, currentRouteMediaId, mediaItems, navigateToMediaPath, pathname]);

  return (
    <BrowserRouteHost>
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
            navigateToMediaPath(mediaItems[nextIndex]);
            setActiveIndex(nextIndex);
          }
        }}
        DetailPanelComponent={detailPanelComponent}
        detailPanelProps={detailPanelProps}
        showComments={false}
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
    </BrowserRouteHost>
  );
}
