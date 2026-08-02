import { useEffect } from "react";

const clamp = (value, min, max) => Math.min(Math.max(value, min), max);

/**
 * Keeps aside content visually aligned with the main scroll container using
 * a single native scrollbar.
 *
 * The aside itself remains fixed in the layout while its inner content is
 * translated in response to the main scroll position, at the same pixel
 * rate as the native scroll. Because there is only one real scrollbar (the
 * main column's), its native scroll range is normally bounded by the main
 * column's own content height. When the aside has *more* content than the
 * main column, that range would be too short to ever reveal the rest of the
 * aside — so an invisible spacer is appended to the scroll container to
 * extend its native scroll range up to whichever column (main or aside) is
 * taller. This way:
 *  - If both columns still have content ahead, both keep moving, at the
 *    same speed (1:1 with scrollTop).
 *  - Once a column runs out of content, it simply stops (the main column
 *    stops changing because there's nothing left to reveal past its own
 *    height; the aside stops because its translate is clamped to its own
 *    max scroll) while the other keeps moving normally.
 *  - If neither has more content than fits, there is nothing to scroll for
 *    either.
 *
 * @param {object} params
 * @param {import("react").RefObject<HTMLElement>} params.asideRef Aside root
 * ref.
 * @param {import("react").RefObject<HTMLElement>} params.scrollContainerRef
 * Main scroll container ref.
 * @returns {void}
 */
export default function useParallelAsideScroll({ asideRef, scrollContainerRef }) {
  useEffect(() => {
    if (typeof window === "undefined") return;

    const aside = asideRef?.current ?? null;
    const scrollRoot = scrollContainerRef?.current ?? aside?.parentElement ?? null;
    if (!aside || !scrollRoot) return;

    // Stable selector because CSS Modules hashes class names.
    const asideInner = aside.querySelector("[data-aside-inner]");
    if (!asideInner) return;

    // Reuse an existing spacer across effect re-runs (e.g. fast refresh)
    // instead of stacking duplicates.
    let spacer = scrollRoot.querySelector(":scope > [data-aside-scroll-spacer]");
    if (!spacer) {
      spacer = document.createElement("div");
      spacer.setAttribute("data-aside-scroll-spacer", "true");
      spacer.setAttribute("aria-hidden", "true");
      spacer.style.width = "100%";
      spacer.style.height = "0px";
      spacer.style.pointerEvents = "none";
      scrollRoot.appendChild(spacer);
    }

    let rafId = 0;
    let mutationRafId = 0;
    let lastKnownAsideMaxScroll = 0;

    const measure = () => {
      const rootViewport = scrollRoot.clientHeight;

      // Zero the spacer before reading scrollHeight so it reflects only the
      // main column's own content, not a spacer height left over from a
      // previous measurement.
      spacer.style.height = "0px";
      const nativeMainMaxScroll = Math.max(0, scrollRoot.scrollHeight - rootViewport);

      aside.style.maxHeight = `${rootViewport}px`;

      const asideViewport = Math.min(rootViewport, aside.clientHeight || rootViewport);
      const contentHeight = asideInner.scrollHeight;
      const asideMaxScroll = Math.max(0, contentHeight - asideViewport);

      // Extend the native scroll range only as much as needed so the taller
      // column (main or aside) can be fully revealed at the same speed.
      const neededSpacer = Math.max(0, asideMaxScroll - nativeMainMaxScroll);
      spacer.style.height = `${neededSpacer}px`;

      lastKnownAsideMaxScroll = asideMaxScroll;
      aside.dataset.asideScrollable = asideMaxScroll > 0 ? "true" : "false";
    };

    const sync = () => {
      rafId = 0;
      const target = clamp(scrollRoot.scrollTop, 0, lastKnownAsideMaxScroll);
      asideInner.style.transform = `translate3d(0, ${-target}px, 0)`;
    };

    const requestSync = () => {
      if (rafId) return;
      rafId = window.requestAnimationFrame(sync);
    };

    const handleScroll = () => requestSync();
    const handleResize = () => {
      measure();
      requestSync();
    };

    const scheduleMeasure = () => {
      if (mutationRafId) return;
      mutationRafId = window.requestAnimationFrame(() => {
        mutationRafId = 0;
        measure();
        requestSync();
      });
    };

    measure();
    sync();

    const resizeObserver = new ResizeObserver(handleResize);
    resizeObserver.observe(scrollRoot);
    resizeObserver.observe(aside);
    resizeObserver.observe(asideInner);

    // Main-column content changes (e.g. an infinite-scroll feed loading more
    // items) don't change scrollRoot's own box size, so ResizeObserver alone
    // wouldn't catch them. Watching childList/subtree mutations does, while
    // ignoring the spacer's own (style-only) updates to avoid feedback loops.
    const mutationObserver = new MutationObserver((records) => {
      const relevant = records.some(
        (record) => record.target !== spacer && !spacer.contains(record.target)
      );
      if (relevant) scheduleMeasure();
    });
    mutationObserver.observe(scrollRoot, { childList: true, subtree: true });

    scrollRoot.addEventListener("scroll", handleScroll, { passive: true });
    window.addEventListener("resize", handleResize);

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      if (mutationRafId) window.cancelAnimationFrame(mutationRafId);
      resizeObserver.disconnect();
      mutationObserver.disconnect();
      scrollRoot.removeEventListener("scroll", handleScroll);
      window.removeEventListener("resize", handleResize);
      spacer.remove();
    };
  }, [asideRef, scrollContainerRef]);
}
