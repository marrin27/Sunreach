import { useEffect } from "react";
import threeColumnStyles from "../styles/ThreeColumnLayout.module.css";

/**
 * Sincroniza el desplazamiento entre la columna principal y el aside para que
 * ambos se desplacen juntos hasta que la columna secundaria agota su contenido.
 *
 * En lugar de fijarlo con `position: sticky`, el hook incrementa progresivamente
 * el padding superior del aside para acompañar al main. Una vez que la altura
 * visible ya no permite mostrar más contenido del lateral, el padding se
 * mantiene en el máximo necesario, evitando el salto brusco al fijar la posición
 * y permitiendo que el main siga avanzando en solitario.
 */
export function useCascadeAsideScroll(regionRef) {
  useEffect(() => {
    const region = regionRef.current;
    if (!region) {
      return;
    }

    // Identificamos las columnas dentro del layout compartido a partir de sus
    // clases generadas por CSS Modules para no depender de selectores globales.
    const asideColumn = region.querySelector(`.${threeColumnStyles.threeColumnAside}`);

    if (!asideColumn) {
      return;
    }

    // Si el contenedor no genera scroll propio (por ejemplo en móvil) el
    // documento será quien maneje el desplazamiento y el comportamiento pegajoso
    // estándar ya será suficiente.
    const resolvedScrollHost =
      region.scrollHeight > region.clientHeight ? region : window;

    let stickThreshold = 0;
    let lastAppliedOffset = -1;

    const computeStickThreshold = () => {
      const computedStyles = getComputedStyle(asideColumn);
      const stickTop = parseFloat(
        computedStyles.getPropertyValue("--three-column-aside-stick-top") || "0"
      );

      // Calculamos cuánto puede acompañar el aside al main antes de fijarse. Si
      // la altura del aside cabe por completo en la ventana visible, se fijará
      // desde el principio para evitar saltos innecesarios.
      const availableViewport =
        resolvedScrollHost === window
          ? window.innerHeight
          : region.clientHeight;

      const asideHeight = asideColumn.scrollHeight;
      stickThreshold = Math.max(0, asideHeight - (availableViewport - stickTop));
    };

    const updateAsideOffset = () => {
      const currentScrollTop =
        resolvedScrollHost === window ? window.scrollY : region.scrollTop;

      const clampedOffset = Math.min(
        Math.max(currentScrollTop, 0),
        stickThreshold
      );

      if (clampedOffset !== lastAppliedOffset) {
        asideColumn.style.setProperty(
          "--three-column-aside-offset",
          `${clampedOffset}px`
        );
        lastAppliedOffset = clampedOffset;
      }
    };

    computeStickThreshold();
    updateAsideOffset();

    const handleResize = () => {
      computeStickThreshold();
      updateAsideOffset();
    };

    const resizeObserver =
      typeof ResizeObserver === "function"
        ? new ResizeObserver(() => {
            computeStickThreshold();
            updateAsideOffset();
          })
        : null;

    resizeObserver?.observe(region);
    resizeObserver?.observe(asideColumn);

    resolvedScrollHost.addEventListener("scroll", updateAsideOffset, {
      passive: true,
    });
    window.addEventListener("resize", handleResize);

    return () => {
      resizeObserver?.disconnect();
      resolvedScrollHost.removeEventListener("scroll", updateAsideOffset);
      window.removeEventListener("resize", handleResize);
      asideColumn.style.removeProperty("--three-column-aside-offset");
    };
  }, [regionRef]);
}
