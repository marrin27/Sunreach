import { useEffect } from "react";

const clamp = (value, min, max) => Math.min(Math.max(value, min), max);

/**
 * Keeps aside content visually aligned with the main scroll container using
 * a single native scrollbar.
 *
 * Design notes
 * ------------
 * The aside root is `position: sticky` inside a vertically-scrolling
 * container. Its inner content is translated by `-scrollTop` so it appears
 * to scroll in lock-step with the main column, while a transparent spacer
 * appended to the scroll container extends the native scroll range to
 * whichever column is taller.
 *
 * Three situations that historically caused the aside to appear "cut off":
 *
 *  1. `aside.clientHeight` was read in the same frame as the `max-height`
 *     write, so the spacer was sized against a stale viewport height and
 *     could never reveal the rest of the aside. We now defer the read by
 *     one animation frame so the layout flush is honoured.
 *
 *  2. The translation was only clamped against the aside's own max scroll,
 *     not against the container's native scroll range. When the `main`
 *     column shrank (e.g. an empty forum state) and a stale `scrollTop`
 *     exceeded the new native range, the aside kept translating upward
 *     and its content escaped the `overflow: hidden` clip box. The
 *     translation is now bounded by `min(asideMax, nativeMax)` and the
 *     stale `scrollTop` is snapped back inside the new range.
 *
 *  3. `transform: translate3d(0, -N, 0)` was left applied even when `N`
 *     became 0, producing a 1px sub-pixel gap above the aside on some
 *     browsers. We reset the transform when there is nothing to scroll.
 *
 * @param {object} params
 * @param {import("react").RefObject<HTMLElement>} params.asideRef Aside root ref.
 * @param {import("react").RefObject<HTMLElement>} params.scrollContainerRef
 * Main scroll container ref.
 * @returns {void}
 */
/**
 * Exported React hook that provides the current module state or behavior.
 * @returns {Object} Hook state, derived values, and actions where applicable.
 */
export default function useParallelAsideScroll({ asideRef, scrollContainerRef }) {
  useEffect(() => {
    if (typeof window === "undefined") return;

    const aside = asideRef?.current ?? null;
    const scrollRoot =
      scrollContainerRef?.current ?? aside?.parentElement ?? null;
    if (!aside || !scrollRoot) return;

    const asideInner = aside.querySelector("[data-aside-inner]");
    if (!asideInner) return;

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
    let measureRafId = 0;
    let pendingMeasureFrame = 0;
    let lastNativeMaxScroll = 0;
    let lastAsideMaxScroll = 0;

    const measure = () => {
      measureRafId = 0;

      const rootViewport = scrollRoot.clientHeight;

      // Bind the aside to the viewport so it never leaks past its own box
      // when the grid row is shorter than the aside's intrinsic height
      // (e.g. an empty `main` column).
      aside.style.maxHeight = `${rootViewport}px`;

      // Zero the spacer so the scrollHeight we read next reflects only the
      // main column's content, not a leftover from a previous measurement.
      spacer.style.height = "0px";

      const runMeasure = () => {
        pendingMeasureFrame = 0;

        const nativeMainMaxScroll = Math.max(
          0,
          scrollRoot.scrollHeight - scrollRoot.clientHeight
        );

        // Read aside.clientHeight *after* the max-height write above has
        // been flushed by the layout engine. Yielding to the next animation
        // frame keeps the value consistent across browsers and jsdom.
        const asideViewport = aside.clientHeight || rootViewport;
        const contentHeight = asideInner.scrollHeight;
        const asideMaxScroll = Math.max(0, contentHeight - asideViewport);

        const neededSpacer = Math.max(
          0,
          asideMaxScroll - nativeMainMaxScroll
        );
        spacer.style.height = `${neededSpacer}px`;

        lastNativeMaxScroll = nativeMainMaxScroll + neededSpacer;
        lastAsideMaxScroll = asideMaxScroll;

        aside.dataset.asideScrollable = asideMaxScroll > 0 ? "true" : "false";

        // If a layout shrink (e.g. `main` went from long to empty) left the
        // container scrolled past its new max, snap it back so the spacer
        // takes over and the aside is not translated past its top.
        if (scrollRoot.scrollTop > lastNativeMaxScroll) {
          scrollRoot.scrollTop = lastNativeMaxScroll;
        }

        sync();
      };

      pendingMeasureFrame =
        typeof window.requestAnimationFrame === "function"
          ? window.requestAnimationFrame(runMeasure)
          : 0;
      if (pendingMeasureFrame === 0) {
        Promise.resolve().then(runMeasure);
      }
    };

    const sync = () => {
      rafId = 0;
      // Bound the translation by both the aside's own max scroll and the
      // container's native scroll range. The latter is the only value the
      // user can actually drive, so we never translate beyond it.
      const max = Math.min(lastAsideMaxScroll, lastNativeMaxScroll);
      const target = clamp(scrollRoot.scrollTop, 0, max);

      if (max <= 0 || target === 0) {
        // Reset the transform to avoid a stale sub-pixel offset leaving a
        // blank gap above the aside when the user scrolls back to the top.
        asideInner.style.transform = "";
      } else {
        asideInner.style.transform = `translate3d(0, ${-target}px, 0)`;
      }
    };

    const requestSync = () => {
      if (rafId) return;
      rafId = window.requestAnimationFrame(sync);
    };

    const handleScroll = () => requestSync();

    const handleResize = () => {
      if (measureRafId) window.cancelAnimationFrame(measureRafId);
      measureRafId = window.requestAnimationFrame(measure);
      requestSync();
    };

    const scheduleMeasure = () => {
      if (measureRafId) return;
      measureRafId = window.requestAnimationFrame(measure);
    };

    // Defer the initial measurement so the layout has a chance to settle
    // (avoids measuring a half-rendered tree on first paint) and so the
    // browser's initial `scrollTop` is honored.
    scheduleMeasure();
    requestSync();

    const resizeObserver = new ResizeObserver(handleResize);
    resizeObserver.observe(scrollRoot);
    resizeObserver.observe(aside);
    resizeObserver.observe(asideInner);

    const mutationObserver = new MutationObserver((records) => {
      const relevant = records.some(
        (record) => record.target !== spacer && !spacer.contains(record.target)
      );
      if (relevant) scheduleMeasure();
    });
    mutationObserver.observe(scrollRoot, { childList: true, subtree: true });

    // Fonts can change content height after first paint.
    if (typeof document !== "undefined" && document.fonts?.ready) {
      document.fonts.ready.then(
        () => scheduleMeasure(),
        () => {
          /* fonts API rejected; nothing to do */
        }
      );
    }

    // Image decode inside the aside can also change content height.
    asideInner.addEventListener("load", scheduleMeasure, true);

    scrollRoot.addEventListener("scroll", handleScroll, { passive: true });
    window.addEventListener("resize", handleResize);

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      if (measureRafId) window.cancelAnimationFrame(measureRafId);
      if (
        pendingMeasureFrame &&
        typeof window.cancelAnimationFrame === "function"
      ) {
        window.cancelAnimationFrame(pendingMeasureFrame);
      }
      resizeObserver.disconnect();
      mutationObserver.disconnect();
      scrollRoot.removeEventListener("scroll", handleScroll);
      window.removeEventListener("resize", handleResize);
      asideInner.removeEventListener("load", scheduleMeasure, true);
      spacer.remove();
      asideInner.style.transform = "";
      aside.style.maxHeight = "";
    };
  }, [asideRef, scrollContainerRef]);
}
