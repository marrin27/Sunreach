import { useLayoutEffect, useState } from "react";

/**
 * Contrato:
 * - Entradas: refs externos de scroll/root/container y un identificador de entidad (`postId`) para recalcular.
 * - Salidas: `visibilityRootEl` y `visibilityRootMargin` para observers de visibilidad.
 * - Casos borde:
 *   - Sin root explícito: usa `scrollRef.current`.
 *   - Sin target (`containerRef.current`): mantiene margen por defecto.
 *   - React StrictMode: el efecto es idempotente, evita setState redundante.
 */
export function useFeedDetailVisibilityRoot({ postId, visibilityRootRef, scrollRef, containerRef }) {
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
    const headerHeight = parseFloat(computed.getPropertyValue("--post-detail-header-height")) || 64;
    const layoutOffset = parseFloat(computed.getPropertyValue("--layout-offset")) || 0;
    const occludedTop = headerHeight + layoutOffset + 4;
    const nextMargin = `${-occludedTop}px 0px 0px 0px`;

    setVisibilityRootMargin((previous) => (previous === nextMargin ? previous : nextMargin));
  }, [containerRef, postId, scrollRef, visibilityRootRef]);

  return { visibilityRootEl, visibilityRootMargin };
}

export default useFeedDetailVisibilityRoot;
