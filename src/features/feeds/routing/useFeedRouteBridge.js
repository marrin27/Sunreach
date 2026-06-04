import { useCallback, useMemo, useRef } from "react";
import { useClientLocation, useClientNavigate } from "@/application/navigation/clientNavigation";
import FeedRouteService from "@/features/feeds/routing/feedRouteService";
import {
  getFeedRouteEntityId,
  shouldRestoreFeedScroll,
} from "./feedRouteScrollPolicy";
import { buildPathWithQuery, readNavigationContext } from "@/application/navigation/query";
import { sanitizeNonMediaReturnPath } from "@/features/feeds/routing/nonMediaReturnPath";
import { logFeedDebug } from "@/features/feeds/routing/feedDebug";

const debugRouteBridge = (step, payload) =>
  logFeedDebug("route-bridge", step, payload);

/**
 * Synchronizes feed detail selection with browser routes and media viewer routes.
 *
 * The hook owns the route-side behavior for opening media, preserving the
 * non-media return route, and restoring scroll after closing media. UI state
 * changes still flow through the feed interaction contract passed by callers.
 *
 * @param {Object} config - Route bridge config.
 * @param {string|number} config.selectedNewsId - Active feed entity id.
 * @param {string} [config.selectedEntityType="news"] - Active feed entity type.
 * @param {Object|null} [config.routeContext=null] - Explicit handle/forum route context.
 * @param {React.RefObject<HTMLElement>} config.scrollContainerRef - Scroll container to restore.
 * @param {React.MutableRefObject<number>} config.latestScrollTopRef - Latest known scroll position.
 * @param {string|Function} config.fallbackDetailPath - Fallback detail path or resolver.
 * @param {Function|null} [config.shouldRestoreScroll=null] - Optional scroll restoration guard.
 * @param {Function} config.closeFeedMedia - Interaction-layer media close handler.
 * @returns {Object} Route media id and media open/close handlers.
 */
export default function useFeedRouteBridge({
  selectedNewsId,
  selectedEntityType = "news",
  routeContext = null,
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
    () => readNavigationContext({ search: location.search ?? "" }),
    [location.search]
  );
  const nonMediaReturnTo = navigationContext.nonMediaReturnTo;

  const currentParsedDetailRoute = useMemo(() => FeedRouteService.parseDetailPath(currentPath), [currentPath]);
  const activeRouteContext = useMemo(() => {
    if (routeContext) return routeContext;

    const scopedSegment = currentParsedDetailRoute?.params?.scope;
    const ownerSlug = currentParsedDetailRoute?.params?.ownerSlug;
    if (!scopedSegment || !ownerSlug) return null;

    if (scopedSegment === "u") {
      return { handle: ownerSlug, scopeType: "handle" };
    }

    if (scopedSegment === "f") {
      return { forum: ownerSlug, scopeType: "forum" };
    }

    return null;
  }, [
    currentParsedDetailRoute?.params?.ownerSlug,
    currentParsedDetailRoute?.params?.scope,
    routeContext,
  ]);
  const isCurrentPathMediaViewerRoute = useMemo(() => {
    if (currentPath.includes("/video/") || currentPath.includes("/photo/") || currentPath.includes("?media=")) {
      return true;
    }

    return Boolean(currentParsedDetailRoute?.params?.mediaId && currentParsedDetailRoute?.params?.mediaType);
  }, [currentParsedDetailRoute?.params?.mediaId, currentParsedDetailRoute?.params?.mediaType, currentPath]);

  const activeRouteEntityType = currentParsedDetailRoute?.type ?? selectedEntityType;
  const resolvedDetailPath = useCallback(
    (entityType, entityId) =>
      FeedRouteService.buildDetailPath({
        entityType,
        entityId,
        routeContext: activeRouteContext,
      }),
    [activeRouteContext]
  );
  const sanitizedNonMediaReturnPath = useMemo(
    () =>
      sanitizeNonMediaReturnPath({
        candidatePath: nonMediaReturnTo,
        fallbackPath: "",
        entityType: activeRouteEntityType,
        entityId: selectedNewsId,
        routeContext: activeRouteContext,
      }),
    [activeRouteContext, activeRouteEntityType, nonMediaReturnTo, selectedNewsId]
  );

  const routeMediaId = useMemo(() => {
    if (!selectedNewsId) return null;
    const detailRoute = currentParsedDetailRoute;
    if (!detailRoute?.type) return null;

    const routeEntityId =
      detailRoute?.params?.newsId ?? detailRoute?.params?.opinionId ?? null;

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
        // Direct media routes have no in-memory origin yet. Recover the closest
        // non-media detail path from query state before opening another media item.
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

    // Normal detail pages capture the exact pre-media route and scroll position
    // so closing the viewer can return without resetting the detail timeline.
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

      // Navigation replacement remounts some detail bodies; wait one frame before
      // restoring scroll so the target container is present.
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
        null;

      const isCurrentDetailEntity =
        currentDetailRoute?.type && String(currentEntityId) === String(selectedNewsId);

      // If the current route already points at the selected entity, extend that
      // path so existing handle/forum scope and query-free detail shape survive.
      const basePath = isCurrentDetailEntity
        ? currentPath.split("?")[0]
        : resolvedDetailPath(selectedEntityType, selectedNewsId);

      const nextPath = FeedRouteService.buildMediaPath({
        basePath,
        mediaId,
        mediaType,
      });
      const effectiveNonMediaReturnPath =
        sanitizedNonMediaReturnPath ||
        sanitizeNonMediaReturnPath({
          candidatePath: currentPath,
          fallbackPath: resolvedDetailPath(selectedEntityType, selectedNewsId),
          entityType: selectedEntityType,
          entityId: selectedNewsId,
          routeContext: activeRouteContext,
        });
      const nextPathWithQuery = buildPathWithQuery(nextPath, {
        nonMediaReturnTo: effectiveNonMediaReturnPath,
      });

      navigate(nextPathWithQuery);

      debugRouteBridge("handleMediaViewerRouteChange:navigate", {
        basePath,
        nextPath: nextPathWithQuery,
      });
    },
    [
      activeRouteContext,
      captureRouteBeforeMediaOpen,
      currentParsedDetailRoute,
      currentPath,
      navigate,
      resolvedDetailPath,
      sanitizedNonMediaReturnPath,
      selectedEntityType,
      selectedNewsId,
    ]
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
    });

    const returnPath = returnPathRef.current;
    const returnEntityId = returnEntityIdRef.current;
    const returnNewsId = returnNewsIdRef.current;
    const returnScrollTop = returnScrollTopRef.current;

    returnPathRef.current = null;
    returnEntityIdRef.current = null;
    returnNewsIdRef.current = null;

    // Prefer the captured route from this session. It is more precise than
    // recomputing from the current media URL, especially after media-to-media nav.
    if (returnPath) {
      let handledByInteraction = false;
      if (typeof closeFeedMedia === "function") {
        const closeResult = closeFeedMedia({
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
        navigate(returnPath, { replace: true });

        debugRouteBridge("handleMediaViewerRouteClose:navigate-returnPath", {
          returnPath,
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
          resolvedDetailPath(activeRouteEntityType, selectedNewsId),
        entityType: activeRouteEntityType,
        entityId: selectedNewsId,
        routeContext: activeRouteContext,
      });

    const resolvedFallbackPath = fallbackPath;

    // Fallback close handles direct media URLs and reloads where refs were never
    // populated. It strips media state but keeps scoped detail context.
    debugRouteBridge("handleMediaViewerRouteClose:resolved-fallback", {
      currentPath,
      fallbackPath,
      resolvedFallbackPath,
    });

    let handledByInteraction = false;
    if (typeof closeFeedMedia === "function") {
      const closeResult = closeFeedMedia({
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
      navigate(resolvedFallbackPath, { replace: true });

      debugRouteBridge("handleMediaViewerRouteClose:navigate-fallback", {
        resolvedFallbackPath,
      });
    }
  }, [
    closeFeedMedia,
    activeRouteContext,
    currentPath,
    fallbackDetailPath,
    navigate,
    resolvedDetailPath,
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
