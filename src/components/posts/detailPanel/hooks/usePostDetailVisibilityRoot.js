import { useLayoutEffect, useState } from "react";

/**
 * Resolves the root and margin used by detail visibility observers.
 *
 * External scroll/root/container refs define the observer boundary. Without an
 * explicit root it falls back to `scrollRef.current`, and without a mounted
 * target it keeps the default margin. State updates are idempotent for React
 * StrictMode.
 */
export function usePostDetailVisibilityRoot({ newsId, visibilityRootRef, scrollRef, containerRef }) {
  const [visibilityRootEl, setVisibilityRootEl] = useState(null);
  const [visibilityRootMargin, setVisibilityRootMargin] = useState("0px 0px 0px 0px");

  useLayoutEffect(() => {
    const rootEl = visibilityRootRef?.current ?? scrollRef?.current ?? null;
    setVisibilityRootEl((previous) => (previous === rootEl ? previous : rootEl));

    const containerEl = containerRef?.current;
    if (!rootEl || !containerEl) {
      setVisibilityRootMargin((previous) =>
        previous === "0px 0px 0px 0px" ? previous : "0px 0px 0px 0px"
      );
      return;
    }

    const computed = getComputedStyle(containerEl);
    const headerHeight = parseFloat(computed.getPropertyValue("--news-detail-header-height")) || 64;
    const layoutOffset = parseFloat(computed.getPropertyValue("--layout-offset")) || 0;

    // Intersection observers should consider content hidden under the sticky
    // detail header as not visible yet. The small extra offset avoids threshold
    // flicker when the header lands on a sub-pixel boundary.
    const occludedTop = headerHeight + layoutOffset + 4;
    const nextMargin = `${-occludedTop}px 0px 0px 0px`;

    setVisibilityRootMargin((previous) => (previous === nextMargin ? previous : nextMargin));
  }, [containerRef, newsId, scrollRef, visibilityRootRef]);

  return { visibilityRootEl, visibilityRootMargin };
}

export default usePostDetailVisibilityRoot;
