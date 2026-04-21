import { useCallback, useMemo, useRef } from "react";
import { useClientLocation, useClientNavigate } from "../navigation/clientRouter";
import {
  buildFeedMediaViewerPath,
  buildFeedEntityPath,
  parseDetailRoute,
} from "../routing/helpers/feedRouteHelpers";
import {
  getFeedRouteEntityId,
  shouldRestoreFeedScroll,
} from "./feedRouteScrollPolicy";
import { normalizeDetailOrigin, resolveFeedReturnPath } from "../navigation/feedNavigationContract";
import { buildPathWithQuery, readNavigationContext } from "../navigation/nextNavigationContract";
import { sanitizeNonMediaReturnPath } from "../navigation/nonMediaReturnPath";
import { logFeedDebug } from "../navigation/feedDebug";

const debugRouteBridge = (step, payload) =>
  logFeedDebug("route-bridge", step, payload);

export default function useFeedRouteBridge({
  selectedNewsId,
  selectedEntityType = "news",
  scrollContainerRef,
  latestScrollTopRef,
  fallbackDetailPath,
  shouldRestoreScroll = null,
  closeFeedMedia,
}) {
  const navigate = useClientNavigate();
  const location = useClientLocation();
  const returnPathRef = useRef(null);
  const returnScrollTopRef = useRef(0);
  const returnEntityIdRef = useRef(null);
  const returnNewsIdRef = useRef(null);

  const currentPath = `${location.pathname}${location.search ?? ""}`;
  const navigationContext = useMemo(
    () => readNavigationContext({ search: location.search ?? "", state: location.state ?? null }),
    [location.search, location.state]
  );
  const nonMediaReturnTo = navigationContext.nonMediaReturnTo;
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
  const sanitizedNonMediaReturnPath = useMemo(
    () =>
      sanitizeNonMediaReturnPath({
        candidatePath: nonMediaReturnTo,
        fallbackPath: "",
        entityType: activeRouteEntityType,
        entityId: selectedNewsId,
      }),
    [activeRouteEntityType, nonMediaReturnTo, selectedNewsId]
  );

  const routeMediaId = useMemo(() => {
    if (!selectedNewsId) return null;
    const detailRoute = currentParsedDetailRoute;
    if (!detailRoute?.type) return null;

    const routeEntityId =
      detailRoute?.params?.newsId ?? detailRoute?.params?.opinionId ?? detailRoute?.params?.newsId ?? null;

    if (String(routeEntityId) !== String(selectedNewsId)) return null;
    return detailRoute?.params?.mediaId ?? null;
  }, [currentParsedDetailRoute, selectedNewsId]);

  const captureRouteBeforeMediaOpen = useCallback(() => {
    debugRouteBridge("captureRouteBeforeMediaOpen:start", {
      isCurrentPathMediaViewerRoute,
      currentPath,
      selectedNewsId,
      nonMediaReturnTo: sanitizedNonMediaReturnPath,
    });

    if (isCurrentPathMediaViewerRoute) {
      if (!returnPathRef.current) {
        const preservedPath = sanitizedNonMediaReturnPath || null;
        if (preservedPath) {
          returnPathRef.current = preservedPath;
          returnEntityIdRef.current = getFeedRouteEntityId(preservedPath);
          returnNewsIdRef.current = selectedNewsId;
          returnScrollTopRef.current =
            scrollContainerRef?.current?.scrollTop ?? latestScrollTopRef?.current ?? 0;
        }
        debugRouteBridge("captureRouteBeforeMediaOpen:media-route-without-preserved-path", {
          currentPath,
          sanitizedNonMediaReturnPath,
        });
      }
      return;
    }

    returnPathRef.current = currentPath;
    returnEntityIdRef.current = getFeedRouteEntityId(currentPath);
    returnNewsIdRef.current = selectedNewsId;
    returnScrollTopRef.current =
      scrollContainerRef?.current?.scrollTop ?? latestScrollTopRef?.current ?? 0;

    debugRouteBridge("captureRouteBeforeMediaOpen:captured", {
      returnPath: returnPathRef.current,
      returnEntityId: returnEntityIdRef.current,
      returnNewsId: returnNewsIdRef.current,
      returnScrollTop: returnScrollTopRef.current,
    });
  }, [
    currentPath,
    isCurrentPathMediaViewerRoute,
    latestScrollTopRef,
    sanitizedNonMediaReturnPath,
    scrollContainerRef,
    selectedNewsId,
  ]);

  const restoreCapturedScroll = useCallback(
    (path, context = {}) => {
      if (!path) return;
      const {
        expectedOriginPath = returnPathRef.current,
        expectedOriginEntityId = returnEntityIdRef.current,
        expectedNewsId = returnNewsIdRef.current,
        expectedScrollTop = returnScrollTopRef.current,
      } = context;

      const canRestore = shouldRestoreFeedScroll({
        fromPath: currentPath,
        toPath: path,
        expectedOriginPath,
        expectedNewsId,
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
      if (!selectedNewsId || !mediaId) return;

      debugRouteBridge("handleMediaViewerRouteChange:input", {
        mediaId,
        mediaType,
        selectedNewsId,
        currentPath,
        currentParsedDetailRoute,
      });

      captureRouteBeforeMediaOpen();

      const currentDetailRoute = currentParsedDetailRoute;
      const currentEntityId =
        currentDetailRoute?.params?.newsId ??
        currentDetailRoute?.params?.opinionId ??
        currentDetailRoute?.params?.newsId ??
        null;

      const isCurrentDetailEntity =
        currentDetailRoute?.type && String(currentEntityId) === String(selectedNewsId);

      const basePath = isCurrentDetailEntity
        ? currentPath.split("?")[0]
        : buildFeedEntityPath(selectedEntityType, selectedNewsId);

      const nextPath = buildFeedMediaViewerPath(basePath, mediaId, mediaType);
      const effectiveNonMediaReturnPath =
        sanitizedNonMediaReturnPath ||
        sanitizeNonMediaReturnPath({
          candidatePath: currentPath,
          fallbackPath: buildFeedEntityPath(selectedEntityType, selectedNewsId),
          entityType: selectedEntityType,
          entityId: selectedNewsId,
        });
      const nextPathWithQuery = buildPathWithQuery(nextPath, {
        nonMediaReturnTo: effectiveNonMediaReturnPath,
      });

      navigate(nextPathWithQuery, {
        state: {
          ...(currentDetailOrigin ? { detailOrigin: currentDetailOrigin } : {}),
          nonMediaReturnTo: effectiveNonMediaReturnPath,
        },
      });

      debugRouteBridge("handleMediaViewerRouteChange:navigate", {
        basePath,
        nextPath: nextPathWithQuery,
        state: {
          ...(currentDetailOrigin ? { detailOrigin: currentDetailOrigin } : {}),
          nonMediaReturnTo: effectiveNonMediaReturnPath,
        },
      });
    },
    [captureRouteBeforeMediaOpen, currentDetailOrigin, currentParsedDetailRoute, currentPath, navigate, sanitizedNonMediaReturnPath, selectedEntityType, selectedNewsId]
  );

  const handleMediaViewerRouteClose = useCallback(() => {
    if (!selectedNewsId) return;

    debugRouteBridge("handleMediaViewerRouteClose:start", {
      selectedNewsId,
      returnPath: returnPathRef.current,
      returnEntityId: returnEntityIdRef.current,
      returnNewsId: returnNewsIdRef.current,
      returnScrollTop: returnScrollTopRef.current,
      fallbackDetailPath,
      activeRouteEntityType,
      currentDetailOrigin,
    });

    const returnPath = returnPathRef.current;
    const returnEntityId = returnEntityIdRef.current;
    const returnNewsId = returnNewsIdRef.current;
    const returnScrollTop = returnScrollTopRef.current;

    returnPathRef.current = null;
    returnEntityIdRef.current = null;
    returnNewsIdRef.current = null;

    if (returnPath) {
      let handledByInteraction = false;
      if (typeof closeFeedMedia === "function") {
        const closeResult = closeFeedMedia({
          detailOrigin: currentDetailOrigin,
          fallbackPath: returnPath,
          nonMediaReturnTo: sanitizedNonMediaReturnPath || returnPath,
        });
        debugRouteBridge("handleMediaViewerRouteClose:closeFeedMedia-returnPath", {
          closeResult,
          returnPath,
        });
        handledByInteraction = Boolean(closeResult);
      }

      if (!handledByInteraction) {
        navigate(returnPath, {
          replace: true,
          state: {
            ...(currentDetailOrigin ? { detailOrigin: currentDetailOrigin } : {}),
            nonMediaReturnTo: sanitizedNonMediaReturnPath || returnPath,
          },
        });

        debugRouteBridge("handleMediaViewerRouteClose:navigate-returnPath", {
          returnPath,
          state: {
            ...(currentDetailOrigin ? { detailOrigin: currentDetailOrigin } : {}),
            nonMediaReturnTo: sanitizedNonMediaReturnPath || returnPath,
          },
        });
      }

      restoreCapturedScroll(returnPath, {
        expectedOriginPath: returnPath,
        expectedOriginEntityId: returnEntityId,
        expectedNewsId: returnNewsId,
        expectedScrollTop: returnScrollTop,
      });
      return;
    }

    const fallbackPath =
      sanitizedNonMediaReturnPath ||
      sanitizeNonMediaReturnPath({
        candidatePath: currentPath,
        fallbackPath:
          (typeof fallbackDetailPath === "function" ? fallbackDetailPath(selectedNewsId) : fallbackDetailPath) ??
          buildFeedEntityPath(activeRouteEntityType, selectedNewsId),
        entityType: activeRouteEntityType,
        entityId: selectedNewsId,
      });

    const resolvedFallbackPath = currentDetailOrigin
      ? resolveFeedReturnPath(currentDetailOrigin, fallbackPath)
      : fallbackPath;

    debugRouteBridge("handleMediaViewerRouteClose:resolved-fallback", {
      currentPath,
      fallbackPath,
      resolvedFallbackPath,
      currentDetailOrigin,
    });

    let handledByInteraction = false;
    if (typeof closeFeedMedia === "function") {
      const closeResult = closeFeedMedia({
        detailOrigin: currentDetailOrigin,
        fallbackPath: resolvedFallbackPath,
        nonMediaReturnTo: sanitizedNonMediaReturnPath || resolvedFallbackPath,
      });
      debugRouteBridge("handleMediaViewerRouteClose:closeFeedMedia-fallback", {
        closeResult,
        resolvedFallbackPath,
      });
      handledByInteraction = Boolean(closeResult);
    }

    if (!handledByInteraction) {
      if (String(resolvedFallbackPath) === String(currentPath)) {
        debugRouteBridge("handleMediaViewerRouteClose:potential-loop-same-path", {
          currentPath,
          resolvedFallbackPath,
        });
      }
      navigate(resolvedFallbackPath, {
        replace: true,
        state: {
          ...(currentDetailOrigin ? { detailOrigin: currentDetailOrigin } : {}),
          nonMediaReturnTo: sanitizedNonMediaReturnPath || resolvedFallbackPath,
        },
      });

      debugRouteBridge("handleMediaViewerRouteClose:navigate-fallback", {
        resolvedFallbackPath,
        state: {
          ...(currentDetailOrigin ? { detailOrigin: currentDetailOrigin } : {}),
          nonMediaReturnTo: sanitizedNonMediaReturnPath || resolvedFallbackPath,
        },
      });
    }
  }, [
    closeFeedMedia,
    currentDetailOrigin,
    currentPath,
    fallbackDetailPath,
    navigate,
    sanitizedNonMediaReturnPath,
    restoreCapturedScroll,
    activeRouteEntityType,
    selectedNewsId,
  ]);

  return {
    routeMediaId,
    captureRouteBeforeMediaOpen,
    handleMediaViewerRouteChange,
    handleMediaViewerRouteClose,
  };
}
