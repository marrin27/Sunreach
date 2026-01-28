import { useEffect } from "react";

const SCROLL_MODES = {
  TOP: "top",
  FREE: "free",
  BOTTOM: "bottom",
};

const readOffset = (element) => {
  if (!element) {
    return 0;
  }

  const styles = getComputedStyle(element);
  const directOffset = parseFloat(styles.getPropertyValue("--three-column-aside-offset"));
  if (Number.isFinite(directOffset)) {
    return directOffset;
  }

  const layoutOffset = parseFloat(styles.getPropertyValue("--layout-offset"));
  return Number.isFinite(layoutOffset) ? layoutOffset : 0;
};

export default function useParallelAsideScroll({ asideRef, scrollContainerRef }) {
  useEffect(() => {
    if (typeof window === "undefined") {
      return undefined;
    }

    const aside = asideRef?.current;
    const scrollRoot = scrollContainerRef?.current ?? aside?.parentElement ?? null;

    if (!aside || !scrollRoot) {
      return undefined;
    }

    let lastMode = null;
    let rafId = null;

    const setMode = (mode) => {
      if (lastMode === mode) {
        return;
      }
      lastMode = mode;
      aside.dataset.scrollMode = mode;
    };

    const updateScrollMode = () => {
      const offset = readOffset(aside);
      const availableHeight = scrollRoot.clientHeight;
      const asideHeight = aside.scrollHeight;

      if (asideHeight <= availableHeight) {
        setMode(SCROLL_MODES.TOP);
        return;
      }

      const rootRect = scrollRoot.getBoundingClientRect();
      const asideRect = aside.getBoundingClientRect();
      const topLimit = rootRect.top + offset;
      const bottomLimit = rootRect.bottom - offset;

      if (asideRect.bottom <= bottomLimit + 0.5) {
        setMode(SCROLL_MODES.BOTTOM);
        return;
      }

      if (asideRect.top >= topLimit - 0.5) {
        setMode(SCROLL_MODES.TOP);
        return;
      }

      setMode(SCROLL_MODES.FREE);
    };

    const scheduleUpdate = () => {
      if (rafId) {
        return;
      }
      rafId = window.requestAnimationFrame(() => {
        rafId = null;
        updateScrollMode();
      });
    };

    updateScrollMode();

    const resizeObserver = new ResizeObserver(scheduleUpdate);
    resizeObserver.observe(aside);
    resizeObserver.observe(scrollRoot);
    scrollRoot.addEventListener("scroll", scheduleUpdate, { passive: true });
    window.addEventListener("resize", scheduleUpdate);

    return () => {
      resizeObserver.disconnect();
      scrollRoot.removeEventListener("scroll", scheduleUpdate);
      window.removeEventListener("resize", scheduleUpdate);
      if (rafId) {
        window.cancelAnimationFrame(rafId);
      }
    };
  }, [asideRef, scrollContainerRef]);
}
