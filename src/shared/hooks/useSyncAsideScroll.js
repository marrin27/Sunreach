// shared/hooks/useSyncAsideScroll.js
import { useEffect } from "react";

/**
 * Sincroniza el desplazamiento del CONTENIDO del aside (inner), no el marco.
 * - scrollContainerRef: ref al contenedor con overflow-y:auto (contentRegion)
 * - mainRef: columna principal
 * - asideOuterRef: <aside> (marco, NO se mueve)
 * - asideInnerRef: envoltorio del contenido del aside (SÍ se mueve)
 */
export function useSyncAsideScroll(
  scrollContainerRef,
  mainRef,
  asideOuterRef,
  asideInnerRef
) {
  useEffect(() => {
    const container = scrollContainerRef?.current;
    const main = mainRef?.current;
    const asideOuter = asideOuterRef?.current;
    const asideInner = asideInnerRef?.current;

    if (!container || !main || !asideOuter || !asideInner) return;

    let maxInnerOffset = 0; // cuánto puede “recorrer” el contenido dentro del marco
    let pinThreshold = 0;   // scrollTop a partir del cual empezamos a fijar el contenido
    let raf = null;

    const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);

    const readOffsetVar = () => {
      // Leemos primero la var específica del aside; si no, la general del layout.
      const sAside = getComputedStyle(asideOuter);
      const sCont = getComputedStyle(container);
      const as = parseFloat(
        sAside.getPropertyValue("--three-column-aside-offset") || "NaN"
      );
      const lo = parseFloat(
        sCont.getPropertyValue("--layout-offset") || "0"
      );
      return Number.isFinite(as) ? as : (Number.isFinite(lo) ? lo : 0);
    };

    const computeMetrics = () => {
      // Altura útil del contenido del aside dentro de su marco
      maxInnerOffset = Math.max(0, asideInner.scrollHeight - asideOuter.clientHeight);

      // Umbral: cuando el top del marco del aside cruza su respiro superior
      const offset = readOffsetVar();
      const cRect = container.getBoundingClientRect();
      const aRect = asideOuter.getBoundingClientRect();

      // ScrollTop al que el top visible del aside cae exactamente en 'offset' px
      pinThreshold = container.scrollTop + (aRect.top - cRect.top) - offset;
      if (!Number.isFinite(pinThreshold)) pinThreshold = 0;
    };

    const apply = () => {
      const y = container.scrollTop;

      // Exceso más allá del umbral en que empezamos a fijar el contenido
      const overshoot = y - pinThreshold;
      const innerOffset = clamp(overshoot, 0, maxInnerOffset);

      // ¡Solo movemos el CONTENIDO del aside!
      asideInner.style.transform = `translateY(${-innerOffset}px)`;
      raf = null;
    };

    const onScroll = () => {
      if (raf == null) raf = requestAnimationFrame(apply);
    };

    // Observamos cambios de tamaño que puedan alterar métricas
    const ro = new ResizeObserver(() => {
      computeMetrics();
      apply();
    });

    computeMetrics();
    apply();

    container.addEventListener("scroll", onScroll, { passive: true });
    ro.observe(container);
    ro.observe(main);
    ro.observe(asideOuter);
    ro.observe(asideInner);

    return () => {
      container.removeEventListener("scroll", onScroll);
      ro.disconnect();
      if (raf != null) cancelAnimationFrame(raf);
      asideInner.style.transform = ""; // limpieza
    };
  }, [scrollContainerRef, mainRef, asideOuterRef, asideInnerRef]);
}
