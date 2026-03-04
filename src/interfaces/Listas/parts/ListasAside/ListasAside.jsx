import threeColumnStyles from "../../../../shared/styles/ThreeColumnLayout.module.css";
import AsideSearch from "../../../../components/aside/AsideSearch";
import { TrendPanel } from "../../../../components/aside/TrendPanel";
import FeaturedSourcesPanel from "../../../../components/aside/FeaturedSourcesPanel";
import { NAVIGATION_DESTINATIONS } from "../../../../app/navigation/adapters/destinationAdapter";
import styles from "./ListasAside.module.css";

export default function ListasAside({
  asideRef,
  activeSection,
  onSubmitGlobalSearch,
  rememberSnapshot,
  topExploreTrends,
  handleNavigate,
  featuredSources,
  handleOpenList,
  handleOpenProfile,
}) {
  return (
    <aside ref={asideRef} className={`${threeColumnStyles.threeColumnAside} ${styles.asideRail}`.trim()}>
      <div className={threeColumnStyles.threeColumnAsideInner} data-aside-inner>
        <AsideSearch
          className={styles.asideSearch}
          activeSection={activeSection}
          onSubmit={onSubmitGlobalSearch}
          originView="lists"
          onRememberState={() => rememberSnapshot()}
        />
        <TrendPanel title="Tendencias del vecindario" titleId="lists-trends-title" items={topExploreTrends} onAction={() => handleNavigate(NAVIGATION_DESTINATIONS.EXPLORAR)} />
        <FeaturedSourcesPanel
          title="Fuentes que alimentan tus listas"
          titleId="lists-featured-sources"
          items={featuredSources}
          headerActionLabel="Ir a 'Ver más tarde'"
          headerActionIcon="fa-solid fa-list-check"
          onHeaderAction={() => handleOpenList("ver-mas-tarde")}
          onItemClick={handleOpenProfile}
        />
      </div>
    </aside>
  );
}
