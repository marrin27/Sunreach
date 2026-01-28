import { useEffect } from "react";

const SCROLLABLE_MODES = {
  TOP: "top",
  BOTTOM: "bottom",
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

    const updateScrollMode = () => {
      const availableHeight = scrollRoot.clientHeight;
      const asideHeight = aside.scrollHeight;
      const nextMode =
        asideHeight > availableHeight ? SCROLLABLE_MODES.BOTTOM : SCROLLABLE_MODES.TOP;

      if (aside.dataset.scrollMode !== nextMode) {
        aside.dataset.scrollMode = nextMode;
      }
    };

    updateScrollMode();

    const resizeObserver = new ResizeObserver(updateScrollMode);
    resizeObserver.observe(aside);
    resizeObserver.observe(scrollRoot);
    window.addEventListener("resize", updateScrollMode);

    return () => {
      resizeObserver.disconnect();
      window.removeEventListener("resize", updateScrollMode);
    };
  }, [asideRef, scrollContainerRef]);
}
