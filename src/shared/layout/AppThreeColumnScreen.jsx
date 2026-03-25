import layoutStyles from "../../shared/layout/AppLayout.module.css";
import threeColumnStyles from "../../shared/layout/ThreeColumnLayout.module.css";

// Scaffold general (obligatorio) para pantallas de 3 columnas.
// slots:
// - sidebar: componente de navegación lateral
// - main: contenido principal
// - aside: contenido del rail derecho
// - scrollContainerRef: ref para el scroller principal
// - asideRef: ref para el aside
export default function AppThreeColumnScreen({
  sidebar,
  main,
  aside,
  scrollContainerRef,
  asideRef,
  pageClassName = "",
  layoutClassName = "",
  contentClassName = "",
  asideClassName = "",
}) {
  return (
    <div className={`${layoutStyles.page} ${pageClassName}`.trim()}>
      <div className={`${layoutStyles.layout} ${layoutClassName}`.trim()}>
        {sidebar}

        <div
          ref={scrollContainerRef}
          className={`${layoutStyles.contentRegion} ${threeColumnStyles.threeColumnLayout} ${contentClassName}`.trim()}
        >
          <div className={threeColumnStyles.threeColumnMain}>{main}</div>

          <aside
            ref={asideRef}
            className={`${threeColumnStyles.threeColumnAside} ${asideClassName}`.trim()}
            aria-label="Panel de contexto"
          >
            <div className={threeColumnStyles.threeColumnAsideInner} data-aside-inner>
              {aside}
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
