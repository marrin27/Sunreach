import AsideSearch from "../../../../components/aside/AsideSearch";
import { TrendPanel } from "../../../../components/aside/TrendPanel";
import FeaturedSourcesPanel from "../../../../components/aside/FeaturedSourcesPanel";
import styles from "./ListsAside.module.css";
import { useI18n } from "../../../../shared/contexts/I18nContext";

export default function ListsAside({
  activeSection,
  onSubmitGlobalSearch,
  rememberSnapshot,
  topExploreTrends,
  handleNavigate,
  featuredSources,
  handleOpenList,
  handleOpenProfile,
}) {
  const { t } = useI18n();
  return (
    <>
      <AsideSearch
        className={styles.asideSearch}
        activeSection={activeSection}
        onSubmit={onSubmitGlobalSearch}
        originView="lists"
        onRememberState={() => rememberSnapshot()}
      />
      <TrendPanel
        title={t("home.neighborhoodTrendsTitle", {}, "Tendencias del vecindario")}
        titleId="lists-trends-title"
        items={topExploreTrends}
        onAction={() => handleNavigate("Explorar")}
      />
      <FeaturedSourcesPanel
        title={t("lists.sourcesThatFeedListsTitle", {}, "Fuentes que alimentan tus listas")}
        titleId="lists-featured-sources"
        items={featuredSources}
        headerActionLabel={t("lists.goToReadLater", {}, "Ir a 'Ver más tarde'")}
        headerActionIcon="fa-solid fa-list-check"
        onHeaderAction={() => handleOpenList("ver-mas-tarde")}
        onItemClick={handleOpenProfile}
      />
    </>
  );
}
