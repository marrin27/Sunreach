import { useEffect } from "react";

const clamp = (value, min, max) => Math.min(Math.max(value, min), max);

export default function useParallelAsideScroll({ asideRef, scrollContainerRef }) {
  useEffect(() => {
    if (typeof window === "undefined") return;

    const aside = asideRef?.current ?? null;
    const scrollRoot = scrollContainerRef?.current ?? aside?.parentElement ?? null;
    if (!aside || !scrollRoot) return;

    // Importante: selector estable (CSS Modules hashea clases)
    const asideInner = aside.querySelector("[data-aside-inner]");
    if (!asideInner) return;

    let rafId = 0;
    let lastKnownMaxScroll = 0;

    const measure = () => {
      const rootViewport = scrollRoot.clientHeight;

      // Fuerza el aside a comportarse como "ventana" del mismo alto que el viewport del scrollRoot
      aside.style.maxHeight = `${rootViewport}px`;

      const asideViewport = Math.min(rootViewport, aside.clientHeight || rootViewport);
      const contentHeight = asideInner.scrollHeight;

      lastKnownMaxScroll = Math.max(0, contentHeight - asideViewport);

      // útil para depurar si el aside realmente tiene recorrido
      aside.dataset.asideScrollable = lastKnownMaxScroll > 0 ? "true" : "false";
    };

    const sync = () => {
      rafId = 0;
      const target = clamp(scrollRoot.scrollTop, 0, lastKnownMaxScroll);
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

    measure();
    sync();

    const resizeObserver = new ResizeObserver(handleResize);
    resizeObserver.observe(scrollRoot);
    resizeObserver.observe(aside);
    resizeObserver.observe(asideInner);

    scrollRoot.addEventListener("scroll", handleScroll, { passive: true });
    window.addEventListener("resize", handleResize);

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      scrollRoot.removeEventListener("scroll", handleScroll);
      window.removeEventListener("resize", handleResize);
    };
  }, [asideRef, scrollContainerRef]);
}
