import { useCallback, useEffect, useLayoutEffect, useRef } from "react";
import { UI_TIMING } from "@/config/timing.config";

/**
 * Default scroll element resolver: the container itself is the scroller.
 *
 * @param {HTMLElement|null} node Layout scroll container.
 * @returns {HTMLElement|null} The same container.
 */
const identityScrollElement = (node) => node;

/** How long a restore keeps retrying while the content is still too short to reach the target. */
const RESTORE_RETRY_WINDOW_MS = UI_TIMING.scrollRestoreRetryMs;

/** User input that takes over the scroll position and cancels a pending restore. */
const USER_INPUT_EVENTS = ["wheel", "touchstart", "keydown", "pointerdown"];

/**
 * Restores and tracks scroll position for a container element.
 *
 * Automatically captures scroll position during user scrolling and restores it when
 * the component remounts or when returning from detail view. When the content is
 * not tall enough yet to reach the saved position (images or async lists still
 * loading), the restore is retried for a short window instead of being lost.
 *
 * @param {Object} config - Configuration object
 * @param {React.MutableRefObject<HTMLElement>} config.scrollContainerRef - Ref to scrollable container
 * @param {number} [config.initialScrollTop=0] - Initial scroll position to restore
 * @param {boolean} [config.isDetailOpen=false] - If true, don't track scroll
 * @param {(node: HTMLElement|null) => HTMLElement|null} [config.resolveScrollElement] - Resolves the element whose `scrollTop` is tracked; defaults to the container itself. Must have a stable identity.
 * @returns {Object} Scroll state refs
 */
export function useScrollRestore({
  scrollContainerRef,
  initialScrollTop = 0,
  isDetailOpen = false,
  resolveScrollElement = identityScrollElement,
}) {
  const latestScrollTopRef = useRef(initialScrollTop ?? 0);
  const pendingScrollTopRef = useRef(initialScrollTop ?? 0);
  const didRestoreScrollRef = useRef(false);
  const didRememberRef = useRef(false);
  // True while a restore is waiting for the content to become tall enough.
  const isRestoringRef = useRef(false);

  useEffect(() => {
    didRestoreScrollRef.current = false;
    pendingScrollTopRef.current = Number.isFinite(initialScrollTop) ? initialScrollTop : 0;
  }, [initialScrollTop]);

  useEffect(() => {
    const node = scrollContainerRef.current;
    if (!node) return undefined;

    const handleScroll = () => {
      if (isDetailOpen || isRestoringRef.current) return;
      const currentScrollTop = resolveScrollElement(node)?.scrollTop ?? 0;
      latestScrollTopRef.current = currentScrollTop;
      pendingScrollTopRef.current = currentScrollTop;
    };

    node.addEventListener("scroll", handleScroll, { passive: true });
    // When the container stops being a scroller (mobile layout) the document scrolls instead.
    window.addEventListener("scroll", handleScroll, { passive: true });

    if (!isDetailOpen && !isRestoringRef.current) {
      const currentScrollTop = resolveScrollElement(node)?.scrollTop ?? pendingScrollTopRef.current ?? 0;
      latestScrollTopRef.current = currentScrollTop;
      pendingScrollTopRef.current = currentScrollTop;
    }

    return () => {
      node.removeEventListener("scroll", handleScroll);
      window.removeEventListener("scroll", handleScroll);
    };
  }, [initialScrollTop, isDetailOpen, resolveScrollElement, scrollContainerRef]);

  useLayoutEffect(() => {
    if (isDetailOpen) {
      didRestoreScrollRef.current = false;
      return undefined;
    }

    const scroller = resolveScrollElement(scrollContainerRef.current);
    if (!scroller) return undefined;
    if (didRestoreScrollRef.current) return undefined;

    isRestoringRef.current = false;
    const targetScrollTop = pendingScrollTopRef.current ?? 0;
    const isAtTarget = () => Math.abs((scroller.scrollTop ?? 0) - targetScrollTop) <= 1;
    const applyTarget = () => {
      const previousBehavior = scroller.style.scrollBehavior;
      scroller.style.scrollBehavior = "auto";
      scroller.scrollTop = targetScrollTop;
      scroller.style.scrollBehavior = previousBehavior;
    };

    if (!isAtTarget()) applyTarget();
    latestScrollTopRef.current = scroller.scrollTop ?? targetScrollTop;
    didRestoreScrollRef.current = true;

    if (targetScrollTop <= 0 || isAtTarget()) return undefined;

    // The content is not tall enough yet: keep the target and retry until the
    // user scrolls, the target is reached or the retry window expires.
    isRestoringRef.current = true;
    const startedAt = performance.now();
    let frameId = 0;

    const settle = () => {
      window.cancelAnimationFrame(frameId);
      USER_INPUT_EVENTS.forEach((eventName) => window.removeEventListener(eventName, settle, true));
      isRestoringRef.current = false;
      latestScrollTopRef.current = scroller.scrollTop ?? 0;
      pendingScrollTopRef.current = scroller.scrollTop ?? 0;
    };

    const tick = () => {
      if (!isAtTarget()) applyTarget();
      if (isAtTarget() || performance.now() - startedAt >= RESTORE_RETRY_WINDOW_MS) {
        settle();
        return;
      }
      frameId = window.requestAnimationFrame(tick);
    };

    USER_INPUT_EVENTS.forEach((eventName) =>
      window.addEventListener(eventName, settle, { passive: true, capture: true })
    );
    frameId = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(frameId);
      USER_INPUT_EVENTS.forEach((eventName) => window.removeEventListener(eventName, settle, true));
      // Interrupted before reaching the target (unmount or a StrictMode re-run):
      // keep the target so the next attempt starts from it.
      if (isRestoringRef.current) {
        didRestoreScrollRef.current = false;
      }
    };
  }, [isDetailOpen, resolveScrollElement, scrollContainerRef]);

  const rememberState = useCallback((overrides = {}, onRememberState) => {
    const scroller = resolveScrollElement(scrollContainerRef.current);
    const snapshot = {
      // While a restore is pending the live offset is clamped, so the target is the truthful value.
      scrollTop: isRestoringRef.current
        ? pendingScrollTopRef.current
        : (scroller?.scrollTop ?? latestScrollTopRef.current ?? 0),
      ...overrides,
    };

    latestScrollTopRef.current = snapshot.scrollTop;
    pendingScrollTopRef.current = snapshot.scrollTop;
    onRememberState?.(snapshot);
    return snapshot;
  }, [resolveScrollElement, scrollContainerRef]);

  return {
    latestScrollTopRef,
    pendingScrollTopRef,
    didRestoreScrollRef,
    didRememberRef,
    rememberState,
  };
}
