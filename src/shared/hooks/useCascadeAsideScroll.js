import { useEffect } from "react";
import threeColumnStyles from "../styles/ThreeColumnLayout.module.css";

/**
 * Sincroniza el comportamiento de desplazamiento entre la columna principal y
 * el aside para que ambos viajen juntos hasta que el aside agota su contenido.
 *
 * Mientras la persona usuaria avanza por la vista, el aside permanece en flujo
 * normal (scrolla junto al main). Cuando la altura visible ya no permite mostrar
 * el resto del aside, se activa una clase pegajosa que lo fija en pantalla.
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

    const updatePinnedState = () => {
      const currentScrollTop =
        resolvedScrollHost === window ? window.scrollY : region.scrollTop;

      if (currentScrollTop >= stickThreshold) {
        asideColumn.classList.add(threeColumnStyles.threeColumnAsidePinned);
      } else {
        asideColumn.classList.remove(threeColumnStyles.threeColumnAsidePinned);
      }
    };

    computeStickThreshold();
    updatePinnedState();

    const handleResize = () => {
      computeStickThreshold();
      updatePinnedState();
    };

    const resizeObserver =
      typeof ResizeObserver === "function"
        ? new ResizeObserver(() => {
            computeStickThreshold();
            updatePinnedState();
          })
        : null;

    resizeObserver?.observe(region);
    resizeObserver?.observe(asideColumn);

    resolvedScrollHost.addEventListener("scroll", updatePinnedState, {
      passive: true,
    });
    window.addEventListener("resize", handleResize);

    return () => {
      resizeObserver?.disconnect();
      resolvedScrollHost.removeEventListener("scroll", updatePinnedState);
      window.removeEventListener("resize", handleResize);
      asideColumn.classList.remove(threeColumnStyles.threeColumnAsidePinned);
    };
  }, [regionRef]);
}
