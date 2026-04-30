import screenLayoutStyles from "./AppThreeColumnScreen.module.css";
import { useI18n } from "../contexts/I18nContext";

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
  sidebarClassName = "",
  asideInnerClassName = "",
}) {
  const { t } = useI18n();
  return (
    <div className={`${screenLayoutStyles.page} ${pageClassName}`.trim()}>
      <div className={`${screenLayoutStyles.layout} ${layoutClassName}`.trim()}>
        {sidebar ? (
          <div className={`${screenLayoutStyles.sidebarRail} ${sidebarClassName}`.trim()}>
            {sidebar}
          </div>
        ) : null}

        <div
          ref={scrollContainerRef}
          className={`${screenLayoutStyles.contentRegion} ${screenLayoutStyles.threeColumnLayout} ${contentClassName}`.trim()}
        >
          <div className={screenLayoutStyles.threeColumnMain}>{main}</div>

          <aside
            ref={asideRef}
            className={`${screenLayoutStyles.threeColumnAside} ${asideClassName}`.trim()}
            aria-label={t("aria.contextPanel", {}, "Panel de contexto")}
          >
            <div
              className={`${screenLayoutStyles.threeColumnAsideInner} ${asideInnerClassName}`.trim()}
              data-aside-inner
            >
              {aside}
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
