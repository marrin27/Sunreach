import { useCallback, useEffect, useLayoutEffect, useRef } from "react";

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
 * @returns {Object} Scroll state refs
 */
export function useScrollRestore({
  scrollContainerRef,
  initialScrollTop = 0,
  isDetailOpen = false,
}) {
  const latestScrollTopRef = useRef(initialScrollTop ?? 0);
  const pendingScrollTopRef = useRef(initialScrollTop ?? 0);
  const didRestoreScrollRef = useRef(false);
  const didRememberRef = useRef(false);

  useEffect(() => {
    didRestoreScrollRef.current = false;
    pendingScrollTopRef.current = Number.isFinite(initialScrollTop) ? initialScrollTop : 0;
  }, [initialScrollTop]);

  useEffect(() => {
    const node = scrollContainerRef.current;
    if (!node) return undefined;

    const handleScroll = () => {
      if (isDetailOpen) return;
      const currentScrollTop = node.scrollTop ?? 0;
      latestScrollTopRef.current = currentScrollTop;
      pendingScrollTopRef.current = currentScrollTop;
    };

    node.addEventListener("scroll", handleScroll, { passive: true });

    if (!isDetailOpen) {
      const currentScrollTop = node.scrollTop ?? pendingScrollTopRef.current ?? 0;
      latestScrollTopRef.current = currentScrollTop;
      pendingScrollTopRef.current = currentScrollTop;
    }

    return () => node.removeEventListener("scroll", handleScroll);
  }, [initialScrollTop, isDetailOpen, scrollContainerRef]);

  useLayoutEffect(() => {
    if (isDetailOpen) {
      didRestoreScrollRef.current = false;
      return undefined;
    }

    const node = scrollContainerRef.current;
    if (!node) return undefined;
    if (didRestoreScrollRef.current) return undefined;
    const targetScrollTop = pendingScrollTopRef.current ?? 0;
    const currentScrollTop = node.scrollTop ?? 0;

    if (Math.abs(currentScrollTop - targetScrollTop) <= 1) {
      latestScrollTopRef.current = currentScrollTop;
      didRestoreScrollRef.current = true;
      return undefined;
    }

    const previousBehavior = node.style.scrollBehavior;
    node.style.scrollBehavior = "auto";
    node.scrollTop = targetScrollTop;
    node.style.scrollBehavior = previousBehavior;
    latestScrollTopRef.current = node.scrollTop ?? targetScrollTop;
    didRestoreScrollRef.current = true;

    return undefined;
  }, [isDetailOpen, scrollContainerRef]);

  const rememberState = useCallback((overrides = {}, onRememberState) => {
    const node = scrollContainerRef.current;
    const snapshot = {
      scrollTop: node?.scrollTop ?? latestScrollTopRef.current ?? 0,
      ...overrides,
    };

    latestScrollTopRef.current = snapshot.scrollTop;
    pendingScrollTopRef.current = snapshot.scrollTop;
    onRememberState?.(snapshot);
    return snapshot;
  }, [scrollContainerRef]);

  return {
    latestScrollTopRef,
    pendingScrollTopRef,
    didRestoreScrollRef,
    didRememberRef,
    rememberState,
  };
}
