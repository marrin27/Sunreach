import { useCallback, useEffect, useMemo, useState } from "react";
import { useClientLocation, useClientNavigate } from "@/application/routing/clientNavigation";
import { PostMediaViewer } from "@/components/posts/media/PostMediaViewer";
import NewsDetailPanel from "@/components/posts/news/NewsDetailPanel";
import OpinionDetailPanel from "@/components/posts/opinion/detailPanel/OpinionDetailPanel";
import PostRouteService from "@/application/navigation/bridges/post/postRouteService";
import BrowserRouteHost from "@/application/appShell/BrowserRouteHost";
import { buildProfileNavigationPath } from "@/application/navigation/bridges/profile/profileNavigation";
import { HOME_PATH } from "@/application/routing/paths";

/**
 * PostMediaBrowserPage component.
 *
 * Renders the media viewer route for a post entity, handling navigation,
 * active media index, profile opening, and safe closing paths.
 *
 * @param {Object} props - Component props.
 * @param {string} [props.entityType="news"] - Entity type, usually "news" or "opinion".
 * @param {Object} props.entity - Post entity data.
 * @param {Array<Object>} props.mediaItems - Media items to display.
 * @param {number} props.initialActiveIndex - Initial media item index.
 * @param {string} [props.returnPath] - Return path after closing media.
 * @param {string} [props.search=""] - Search query string to preserve.
 * @returns {import("react").ReactElement} The post media route page.
 */
export default function PostMediaBrowserPage({
  entityType = "news",
  entity,
  mediaItems,
  initialActiveIndex,
  returnPath,
  search = "",
}) {
  const navigate = useClientNavigate();
  const location = useClientLocation();
  const pathname = location.pathname ?? "";
  const normalizedSearch = String(search ?? "");
  const activeSearch = typeof location.search === "string" ? location.search : normalizedSearch;
  const searchWithPrefix = activeSearch
    ? activeSearch.startsWith("?")
      ? activeSearch
      : `?${activeSearch}`
    : "";
  const [activeIndex, setActiveIndex] = useState(initialActiveIndex);
  const [showComments, setShowComments] = useState(() => {
    return new URLSearchParams(activeSearch.replace(/^\?/, "")).get("showComments") === "1";
  });

  const handleClose = useCallback(() => {
    navigate(returnPath ?? HOME_PATH, { replace: true });
  }, [navigate, returnPath]);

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
    const parsedRoute = PostRouteService.parseDetailPath(pathname || "");
    return parsedRoute?.params?.mediaId ?? null;
  }, [pathname]);

  const navigateToMediaPath = useCallback(
    (nextMediaItem) => {
      if (!nextMediaItem?.id) return;
      const currentBasePath = pathname || returnPath || HOME_PATH;
      const nextPath = PostRouteService.buildMediaPathFromDetailPath(
        currentBasePath,
        nextMediaItem.id,
        nextMediaItem.type ?? "photo"
      );
      const nextPathWithQuery = searchWithPrefix ? `${nextPath}${searchWithPrefix}` : nextPath;
      navigate(nextPathWithQuery, { replace: true });
    },
    [navigate, pathname, returnPath, searchWithPrefix]
  );

  const handleToggleComments = useCallback(() => {
    const nextIsVisible = !showComments;
    setShowComments(nextIsVisible);

    const searchParams = new URLSearchParams(searchWithPrefix.replace(/^\?/, ""));
    if (nextIsVisible) {
      searchParams.set("showComments", "1");
    } else {
      searchParams.delete("showComments");
    }

    const serializedSearch = searchParams.toString();
    navigate(
      serializedSearch ? `${pathname}?${serializedSearch}` : pathname,
      { replace: true }
    );
  }, [navigate, pathname, searchWithPrefix, showComments]);

  useEffect(() => {
    const isVisible =
      new URLSearchParams(activeSearch.replace(/^\?/, "")).get("showComments") === "1";
    setShowComments(isVisible);
  }, [activeSearch]);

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
    const isNumericRoute = /^\d+$/.test(String(currentRouteMediaId ?? ""));
    const routeMatches = isNumericRoute
        ? activeIndex === Number(currentRouteMediaId) - 1
        : String(activeMedia.id) === String(currentRouteMediaId ?? "");
    if (routeMatches) {
      return;
    }
    navigateToMediaPath(activeMedia);
  }, [activeIndex, currentRouteMediaId, mediaItems, navigateToMediaPath, pathname]);

  return (
    <BrowserRouteHost>
      <PostMediaViewer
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
        showComments={showComments}
        onToggleComments={handleToggleComments}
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
