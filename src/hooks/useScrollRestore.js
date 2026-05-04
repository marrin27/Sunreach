import { useCallback, useEffect, useLayoutEffect, useRef } from "react";

/**
 * Logs scroll restoration events during development.
 * @private
 */
function logScrollRestoreDebug() {}

/**
 * Restores and tracks scroll position for a container element.
 * 
 * Automatically captures scroll position during user scrolling and restores it when
 * the component remounts or when returning from detail view.
 * 
 * @param {Object} config - Configuration object
 * @param {React.MutableRefObject<HTMLElement>} config.scrollContainerRef - Ref to scrollable container
 * @param {number} [config.initialScrollTop=0] - Initial scroll position to restore
 * @param {boolean} [config.isDetailOpen=false] - If true, don't track scroll
 * @param {string} [config.restoreKey] - Optional key for debug logging
 * @returns {Object} Scroll state refs
 */
export function useScrollRestore({
  scrollContainerRef,
  initialScrollTop = 0,
  isDetailOpen = false,
  restoreKey,
}) {
  const latestScrollTopRef = useRef(initialScrollTop ?? 0);
  const pendingScrollTopRef = useRef(initialScrollTop ?? 0);
  const didRestoreScrollRef = useRef(false);
  const didRememberRef = useRef(false);

  useEffect(() => {
    didRestoreScrollRef.current = false;
    pendingScrollTopRef.current = Number.isFinite(initialScrollTop) ? initialScrollTop : 0;
    logScrollRestoreDebug("init", { restoreKey: restoreKey ?? null, initialScrollTop, pendingScrollTop: pendingScrollTopRef.current });
  }, [initialScrollTop, restoreKey]);

  useEffect(() => {
    const node = scrollContainerRef.current;
    if (!node) return undefined;

    const handleScroll = () => {
      if (isDetailOpen) return;
      const currentScrollTop = node.scrollTop ?? 0;
      latestScrollTopRef.current = currentScrollTop;
      pendingScrollTopRef.current = currentScrollTop;
      logScrollRestoreDebug("scroll:update", {
        restoreKey: restoreKey ?? null,
        currentScrollTop,
      });
    };

    node.addEventListener("scroll", handleScroll, { passive: true });
    logScrollRestoreDebug("observer:bind", {
      restoreKey: restoreKey ?? null,
      isDetailOpen,
      initialScrollTop,
      nodeScrollTop: node.scrollTop ?? 0,
      pendingScrollTop: pendingScrollTopRef.current ?? 0,
    });

    if (!isDetailOpen) {
      const currentScrollTop = node.scrollTop ?? pendingScrollTopRef.current ?? 0;
      latestScrollTopRef.current = currentScrollTop;
      pendingScrollTopRef.current = currentScrollTop;
    }

    return () => node.removeEventListener("scroll", handleScroll);
  }, [initialScrollTop, isDetailOpen, restoreKey, scrollContainerRef]);

  useLayoutEffect(() => {
    if (isDetailOpen) {
      didRestoreScrollRef.current = false;
      return undefined;
    }

    const node = scrollContainerRef.current;
    if (!node) return undefined;
    if (didRestoreScrollRef.current) return undefined;

    const targetScrollTop = pendingScrollTopRef.current ?? 0;
    logScrollRestoreDebug("restore:attempt", { restoreKey: restoreKey ?? null, targetScrollTop, currentScrollTop: node.scrollTop ?? 0 });
    const currentScrollTop = node.scrollTop ?? 0;

    if (Math.abs(currentScrollTop - targetScrollTop) <= 1) {
      latestScrollTopRef.current = currentScrollTop;
      didRestoreScrollRef.current = true;
      logScrollRestoreDebug("restore:skipped-same-position", {
        restoreKey: restoreKey ?? null,
        currentScrollTop,
        targetScrollTop,
      });
      return undefined;
    }

    const previousBehavior = node.style.scrollBehavior;
    node.style.scrollBehavior = "auto";
    node.scrollTop = targetScrollTop;
    node.style.scrollBehavior = previousBehavior;
    latestScrollTopRef.current = node.scrollTop ?? targetScrollTop;
    didRestoreScrollRef.current = true;
    logScrollRestoreDebug("restore:applied", { restoreKey: restoreKey ?? null, appliedScrollTop: latestScrollTopRef.current });

    return undefined;
  }, [isDetailOpen, scrollContainerRef, restoreKey]);

  const rememberState = useCallback((overrides = {}, onRememberState) => {
    const node = scrollContainerRef.current;
    const snapshot = {
      scrollTop: node?.scrollTop ?? latestScrollTopRef.current ?? 0,
      ...overrides,
    };

    latestScrollTopRef.current = snapshot.scrollTop;
    pendingScrollTopRef.current = snapshot.scrollTop;
    onRememberState?.(snapshot);
    logScrollRestoreDebug("remember", {
      restoreKey: restoreKey ?? null,
      snapshot,
      nodeScrollTop: node?.scrollTop ?? null,
      latestScrollTop: latestScrollTopRef.current ?? null,
      pendingScrollTop: pendingScrollTopRef.current ?? null,
    });
    return snapshot;
  }, [restoreKey, scrollContainerRef]);

  return {
    latestScrollTopRef,
    pendingScrollTopRef,
    didRestoreScrollRef,
    didRememberRef,
    rememberState,
  };
}
