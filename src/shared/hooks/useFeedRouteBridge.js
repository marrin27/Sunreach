import { useCallback, useMemo, useRef } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import {
  buildFeedMediaViewerPath,
  buildPostPath,
  parseDetailRoute,
} from "../../app/navigation/config/detailRoutes.config";

export default function useFeedRouteBridge({
  selectedPostId,
  scrollContainerRef,
  latestScrollTopRef,
  fallbackDetailPath,
  shouldRestoreScroll = null,
}) {
  const navigate = useNavigate();
  const location = useLocation();
  const returnPathRef = useRef(null);
  const returnScrollTopRef = useRef(0);

  const currentPath = `${location.pathname}${location.search ?? ""}`;

  const routeMediaId = useMemo(() => {
    if (!selectedPostId) return null;
    const detailRoute = parseDetailRoute(currentPath);
    if (detailRoute?.type !== "post") return null;
    if (detailRoute?.params?.postId !== selectedPostId) return null;
    return detailRoute?.params?.mediaId ?? null;
  }, [currentPath, selectedPostId]);

  const captureRouteBeforeMediaOpen = useCallback(() => {
    if (currentPath.includes("?media=")) {
      return;
    }

    returnPathRef.current = currentPath;
    returnScrollTopRef.current =
      scrollContainerRef?.current?.scrollTop ?? latestScrollTopRef?.current ?? 0;
  }, [currentPath, latestScrollTopRef, scrollContainerRef]);

  const restoreCapturedScroll = useCallback((path) => {
    if (!path) return;
    const canRestore =
      typeof shouldRestoreScroll === "function" ? shouldRestoreScroll(path) : true;
    if (!canRestore) return;

    requestAnimationFrame(() => {
      const node = scrollContainerRef?.current;
      if (!node) return;
      node.scrollTop = returnScrollTopRef.current ?? latestScrollTopRef?.current ?? 0;
    });
  }, [latestScrollTopRef, scrollContainerRef, shouldRestoreScroll]);

  const handleMediaViewerRouteChange = useCallback((mediaId) => {
    if (!selectedPostId || !mediaId) return;

    captureRouteBeforeMediaOpen();
    navigate(buildFeedMediaViewerPath(buildPostPath(selectedPostId), mediaId));
  }, [captureRouteBeforeMediaOpen, navigate, selectedPostId]);

  const handleMediaViewerRouteClose = useCallback(() => {
    if (!selectedPostId) return;

    const returnPath = returnPathRef.current;
    returnPathRef.current = null;

    if (returnPath) {
      navigate(returnPath, { replace: true });
      restoreCapturedScroll(returnPath);
      return;
    }

    const fallbackPath =
      (typeof fallbackDetailPath === "function" ? fallbackDetailPath(selectedPostId) : fallbackDetailPath) ??
      buildPostPath(selectedPostId);
    navigate(fallbackPath, { replace: true });
  }, [fallbackDetailPath, navigate, restoreCapturedScroll, selectedPostId]);

  return {
    routeMediaId,
    captureRouteBeforeMediaOpen,
    handleMediaViewerRouteChange,
    handleMediaViewerRouteClose,
  };
}
