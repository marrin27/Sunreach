import { useEffect, useRef } from "react";

/**
 * Keeps the active media item visible inside the available detail scroll root.
 *
 * Missing roots or active targets are no-ops. `activeItemKeyRef` makes repeated
 * StrictMode executions idempotent for the same media key.
 */
export function useFeedDetailActiveMediaAutoScroll({
  activeMediaKey,
  activeItemRef,
  scrollRef,
  visibilityRootRef,
}) {
  const activeItemKeyRef = useRef(null);

  useEffect(() => {
    if (!activeMediaKey) {
      activeItemKeyRef.current = null;
      return;
    }
    if (activeItemKeyRef.current === activeMediaKey) return;
    activeItemKeyRef.current = activeMediaKey;

    const target = activeItemRef?.current;
    if (!target) return;

    const root = visibilityRootRef?.current ?? scrollRef?.current;
    if (!root) return;

    const rootRect = root === window ? { top: 0, bottom: window.innerHeight } : root.getBoundingClientRect();
    const targetRect = target.getBoundingClientRect();
    const isFullyVisible = targetRect.top >= rootRect.top && targetRect.bottom <= rootRect.bottom;

    if (!isFullyVisible) {
      target.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }
  }, [activeItemRef, activeMediaKey, scrollRef, visibilityRootRef]);
}

export default useFeedDetailActiveMediaAutoScroll;
