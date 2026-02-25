import { useEffect, useRef } from "react";

/**
 * Contrato:
 * - Entradas: `activeMediaKey` y refs externos (`activeItemRef`, `scrollRef`, `visibilityRootRef`).
 * - Salida: no retorna valor; asegura visibilidad del media activo en el root disponible.
 * - Casos borde:
 *   - Sin root: no-op.
 *   - Sin target activo: no-op.
 *   - React StrictMode: idempotente con `activeItemKeyRef` para ignorar ejecuciones repetidas.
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
