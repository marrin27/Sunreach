import { useCallback, useMemo, useRef } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import {
  buildFeedMediaViewerPath,
  buildFeedEntityPath,
  parseDetailRoute,
} from "../../app/router/routeHelpers";
import {
  getFeedRouteEntityId,
  shouldRestoreFeedScroll,
} from "./feedRouteScrollPolicy";
import { normalizeDetailOrigin, resolveFeedReturnPath } from "../navigation/feedNavigationContract";

const FEED_DEBUG_PREFIX = "[feed-debug][route-bridge]";

function logFeedDebug(step, payload) {
  if (process.env.NODE_ENV === "production") return;
  console.log(`${FEED_DEBUG_PREFIX} ${step}`, payload);
}

export default function useFeedRouteBridge({
  selectedPostId,
  selectedEntityType = "post",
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
  const routeReturnTo = typeof location.state?.returnTo === "string" ? location.state.returnTo : null;
  const nonMediaReturnTo =
    typeof location.state?.nonMediaReturnTo === "string" ? location.state.nonMediaReturnTo : null;
  const currentDetailOrigin = useMemo(
    () => normalizeDetailOrigin(location.state?.detailOrigin ?? null),
    [location.state]
  );

  const currentParsedDetailRoute = useMemo(() => parseDetailRoute(currentPath), [currentPath]);
  const isCurrentPathMediaViewerRoute = useMemo(() => {
    if (currentPath.includes("/video/") || currentPath.includes("/photo/") || currentPath.includes("?media=")) {
      return true;
    }

    return Boolean(currentParsedDetailRoute?.params?.mediaId && currentParsedDetailRoute?.params?.mediaType);
  }, [currentParsedDetailRoute?.params?.mediaId, currentParsedDetailRoute?.params?.mediaType, currentPath]);

  const activeRouteEntityType = currentParsedDetailRoute?.type ?? selectedEntityType;

  const routeMediaId = useMemo(() => {
    if (!selectedPostId) return null;
    const detailRoute = currentParsedDetailRoute;
    if (!detailRoute?.type) return null;

    const routeEntityId =
      detailRoute?.params?.postId ?? detailRoute?.params?.opinionId ?? detailRoute?.params?.newsId ?? null;

    if (String(routeEntityId) !== String(selectedPostId)) return null;
    return detailRoute?.params?.mediaId ?? null;
  }, [currentParsedDetailRoute, selectedPostId]);

  const captureRouteBeforeMediaOpen = useCallback(() => {
    logFeedDebug("captureRouteBeforeMediaOpen:start", {
      isCurrentPathMediaViewerRoute,
      currentPath,
      selectedPostId,
      routeReturnTo,
      nonMediaReturnTo,
    });

    if (isCurrentPathMediaViewerRoute) {
      if (!returnPathRef.current) {
        const preservedPath = nonMediaReturnTo ?? routeReturnTo ?? null;
        if (preservedPath) {
          returnPathRef.current = preservedPath;
          returnEntityIdRef.current = getFeedRouteEntityId(preservedPath);
          returnPostIdRef.current = selectedPostId;
          returnScrollTopRef.current =
            scrollContainerRef?.current?.scrollTop ?? latestScrollTopRef?.current ?? 0;
        }
      }
      return;
    }

    returnPathRef.current = currentPath;
    returnEntityIdRef.current = getFeedRouteEntityId(currentPath);
    returnPostIdRef.current = selectedPostId;
    returnScrollTopRef.current =
      scrollContainerRef?.current?.scrollTop ?? latestScrollTopRef?.current ?? 0;

    logFeedDebug("captureRouteBeforeMediaOpen:captured", {
      returnPath: returnPathRef.current,
      returnEntityId: returnEntityIdRef.current,
      returnPostId: returnPostIdRef.current,
      returnScrollTop: returnScrollTopRef.current,
    });
  }, [
    currentPath,
    isCurrentPathMediaViewerRoute,
    latestScrollTopRef,
    nonMediaReturnTo,
    routeReturnTo,
    scrollContainerRef,
    selectedPostId,
  ]);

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
    (mediaId, mediaType = "photo") => {
      if (!selectedPostId || !mediaId) return;

      logFeedDebug("handleMediaViewerRouteChange:input", {
        mediaId,
        mediaType,
        selectedPostId,
        currentPath,
        currentParsedDetailRoute,
      });

      captureRouteBeforeMediaOpen();

      const currentDetailRoute = currentParsedDetailRoute;
      const currentEntityId =
        currentDetailRoute?.params?.postId ??
        currentDetailRoute?.params?.opinionId ??
        currentDetailRoute?.params?.newsId ??
        null;

      const isCurrentDetailEntity =
        currentDetailRoute?.type && String(currentEntityId) === String(selectedPostId);

      const basePath = isCurrentDetailEntity
        ? currentPath.split("?")[0]
        : buildFeedEntityPath(selectedEntityType, selectedPostId);

      navigate(buildFeedMediaViewerPath(basePath, mediaId, mediaType), {
        state: {
          ...(currentDetailOrigin ? { detailOrigin: currentDetailOrigin } : {}),
          returnTo: currentPath,
          nonMediaReturnTo: nonMediaReturnTo ?? currentPath,
        },
      });

      logFeedDebug("handleMediaViewerRouteChange:navigate", {
        basePath,
        nextPath: buildFeedMediaViewerPath(basePath, mediaId, mediaType),
        state: {
          ...(currentDetailOrigin ? { detailOrigin: currentDetailOrigin } : {}),
          returnTo: currentPath,
          nonMediaReturnTo: nonMediaReturnTo ?? currentPath,
        },
      });
    },
    [captureRouteBeforeMediaOpen, currentDetailOrigin, currentParsedDetailRoute, currentPath, navigate, nonMediaReturnTo, selectedEntityType, selectedPostId]
  );

  const handleMediaViewerRouteClose = useCallback(() => {
    if (!selectedPostId) return;

    logFeedDebug("handleMediaViewerRouteClose:start", {
      selectedPostId,
      returnPath: returnPathRef.current,
      returnEntityId: returnEntityIdRef.current,
      returnPostId: returnPostIdRef.current,
      returnScrollTop: returnScrollTopRef.current,
      routeReturnTo,
      fallbackDetailPath,
      activeRouteEntityType,
      currentDetailOrigin,
    });

    const returnPath = returnPathRef.current;
    const returnEntityId = returnEntityIdRef.current;
    const returnPostId = returnPostIdRef.current;
    const returnScrollTop = returnScrollTopRef.current;

    returnPathRef.current = null;
    returnEntityIdRef.current = null;
    returnPostIdRef.current = null;

    if (returnPath) {
      let handledByInteraction = false;
      if (typeof closeFeedMedia === "function") {
        const closeResult = closeFeedMedia({
          detailOrigin: currentDetailOrigin,
          fallbackPath: returnPath,
          nonMediaReturnTo: nonMediaReturnTo ?? returnPath,
        });
        handledByInteraction = Boolean(closeResult);
      }

      if (!handledByInteraction) {
        navigate(returnPath, {
          replace: true,
          state: {
            ...(currentDetailOrigin ? { detailOrigin: currentDetailOrigin } : {}),
            nonMediaReturnTo: nonMediaReturnTo ?? returnPath,
          },
        });

        logFeedDebug("handleMediaViewerRouteClose:navigate-returnPath", {
          returnPath,
          state: {
            ...(currentDetailOrigin ? { detailOrigin: currentDetailOrigin } : {}),
            nonMediaReturnTo: nonMediaReturnTo ?? returnPath,
          },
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
      routeReturnTo ??
      (typeof fallbackDetailPath === "function" ? fallbackDetailPath(selectedPostId) : fallbackDetailPath) ??
      buildFeedEntityPath(activeRouteEntityType, selectedPostId);

    const resolvedFallbackPath = currentDetailOrigin
      ? resolveFeedReturnPath(currentDetailOrigin, fallbackPath)
      : fallbackPath;

    let handledByInteraction = false;
    if (typeof closeFeedMedia === "function") {
      const closeResult = closeFeedMedia({
        detailOrigin: currentDetailOrigin,
        fallbackPath: resolvedFallbackPath,
        nonMediaReturnTo: nonMediaReturnTo ?? resolvedFallbackPath,
      });
      handledByInteraction = Boolean(closeResult);
    }

    if (!handledByInteraction) {
      navigate(resolvedFallbackPath, {
        replace: true,
        state: {
          ...(currentDetailOrigin ? { detailOrigin: currentDetailOrigin } : {}),
          nonMediaReturnTo: nonMediaReturnTo ?? resolvedFallbackPath,
        },
      });

      logFeedDebug("handleMediaViewerRouteClose:navigate-fallback", {
        resolvedFallbackPath,
        state: {
          ...(currentDetailOrigin ? { detailOrigin: currentDetailOrigin } : {}),
          nonMediaReturnTo: nonMediaReturnTo ?? resolvedFallbackPath,
        },
      });
    }
  }, [
    closeFeedMedia,
    currentDetailOrigin,
    fallbackDetailPath,
    navigate,
    nonMediaReturnTo,
    restoreCapturedScroll,
    activeRouteEntityType,
    routeReturnTo,
    selectedEntityType,
    selectedPostId,
  ]);

  return {
    routeMediaId,
    captureRouteBeforeMediaOpen,
    handleMediaViewerRouteChange,
    handleMediaViewerRouteClose,
  };
}
