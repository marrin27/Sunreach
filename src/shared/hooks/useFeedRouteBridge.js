import { useCallback, useMemo, useRef } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import {
  buildFeedMediaViewerPath,
  buildPostPath,
  parseDetailRoute,
} from "../../app/navigation/core/navigationEngine";
import {
  getFeedRouteEntityId,
  shouldRestoreFeedScroll,
} from "./feedRouteScrollPolicy";
import { normalizeDetailOrigin, resolveFeedReturnPath } from "../navigation/feedNavigationContract";

export default function useFeedRouteBridge({
  selectedPostId,
  scrollContainerRef,
  latestScrollTopRef,
  fallbackDetailPath,
  shouldRestoreScroll = null,
  closeFeedMedia,
}) {
  const navigate = useNavigate();
  const location = useLocation();
  const returnPathRef = useRef(null);
  const returnScrollTopRef = useRef(0);
  const returnEntityIdRef = useRef(null);
  const returnPostIdRef = useRef(null);

  const currentPath = `${location.pathname}${location.search ?? ""}`;
  const currentDetailOrigin = useMemo(
    () => normalizeDetailOrigin(location.state?.detailOrigin ?? null),
    [location.state]
  );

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
    returnEntityIdRef.current = getFeedRouteEntityId(currentPath);
    returnPostIdRef.current = selectedPostId;
    returnScrollTopRef.current =
      scrollContainerRef?.current?.scrollTop ?? latestScrollTopRef?.current ?? 0;
  }, [currentPath, latestScrollTopRef, scrollContainerRef, selectedPostId]);

  const restoreCapturedScroll = useCallback(
    (path, context = {}) => {
      if (!path) return;
      const {
        expectedOriginPath = returnPathRef.current,
        expectedOriginEntityId = returnEntityIdRef.current,
        expectedPostId = returnPostIdRef.current,
        expectedScrollTop = returnScrollTopRef.current,
      } = context;

      const canRestore = shouldRestoreFeedScroll({
        fromPath: currentPath,
        toPath: path,
        expectedOriginPath,
        expectedPostId,
        shouldRestoreScroll,
      });

      if (!canRestore) return;

      const targetEntityId = getFeedRouteEntityId(path);
      if (targetEntityId !== expectedOriginEntityId) return;

      requestAnimationFrame(() => {
        const node = scrollContainerRef?.current;
        if (!node) return;
        node.scrollTop = expectedScrollTop ?? latestScrollTopRef?.current ?? 0;
      });
    },
    [currentPath, latestScrollTopRef, scrollContainerRef, shouldRestoreScroll]
  );

  const handleMediaViewerRouteChange = useCallback(
    (mediaId) => {
      if (!selectedPostId || !mediaId) return;

      captureRouteBeforeMediaOpen();
      navigate(buildFeedMediaViewerPath(buildPostPath(selectedPostId), mediaId), {
        state: currentDetailOrigin ? { detailOrigin: currentDetailOrigin } : undefined,
      });
    },
    [captureRouteBeforeMediaOpen, currentDetailOrigin, navigate, selectedPostId]
  );

  const handleMediaViewerRouteClose = useCallback(() => {
    if (!selectedPostId) return;

    const returnPath = returnPathRef.current;
    const returnEntityId = returnEntityIdRef.current;
    const returnPostId = returnPostIdRef.current;
    const returnScrollTop = returnScrollTopRef.current;

    returnPathRef.current = null;
    returnEntityIdRef.current = null;
    returnPostIdRef.current = null;

    if (returnPath) {
      if (typeof closeFeedMedia === "function") {
        closeFeedMedia({ detailOrigin: currentDetailOrigin, fallbackPath: returnPath });
      } else {
        navigate(returnPath, {
          replace: true,
          state: currentDetailOrigin ? { detailOrigin: currentDetailOrigin } : undefined,
        });
      }
      restoreCapturedScroll(returnPath, {
        expectedOriginPath: returnPath,
        expectedOriginEntityId: returnEntityId,
        expectedPostId: returnPostId,
        expectedScrollTop: returnScrollTop,
      });
      return;
    }

    const fallbackPath =
      (typeof fallbackDetailPath === "function" ? fallbackDetailPath(selectedPostId) : fallbackDetailPath) ??
      buildPostPath(selectedPostId);

    const resolvedFallbackPath = currentDetailOrigin
      ? resolveFeedReturnPath(currentDetailOrigin, fallbackPath)
      : fallbackPath;

    if (typeof closeFeedMedia === "function") {
      closeFeedMedia({ detailOrigin: currentDetailOrigin, fallbackPath: resolvedFallbackPath });
      return;
    }

    navigate(resolvedFallbackPath, {
      replace: true,
      state: currentDetailOrigin ? { detailOrigin: currentDetailOrigin } : undefined,
    });
  }, [
    closeFeedMedia,
    currentDetailOrigin,
    fallbackDetailPath,
    navigate,
    restoreCapturedScroll,
    selectedPostId,
  ]);

  return {
    routeMediaId,
    captureRouteBeforeMediaOpen,
    handleMediaViewerRouteChange,
    handleMediaViewerRouteClose,
  };
}
