import AsideSearch from "../../../../components/aside/AsideSearch";
import { TrendPanel } from "../../../../components/aside/TrendPanel";
import FeaturedSourcesPanel from "../../../../components/aside/FeaturedSourcesPanel";
import styles from "./ListsAside.module.css";
import { useI18n } from "../../../../contexts/I18nContext";

/**
 * Aside rail for Lists.
 *
 * Keeps the standard aside composition: search, trends, and featured sources.
 * Search persists the Lists snapshot before leaving the view.
 *
 * @param {Object} props - Aside props.
 * @param {string} props.activeSection - Current app section.
 * @param {Function} props.onSubmitGlobalSearch - Global search callback.
 * @param {Function} props.rememberSnapshot - Lists snapshot callback.
 * @param {Array<Object>} props.topExploreTrends - Trend panel items.
 * @param {Function} props.handleNavigate - Section navigation callback.
 * @param {Array<Object>} props.featuredSources - Featured source profiles.
 * @param {Function} props.handleOpenList - Opens a list detail.
 * @param {Function} props.handleOpenProfile - Opens a source profile.
 * @returns {import("react").ReactElement} Lists aside content.
 */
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
        title={t("home.neighborhoodTrendsTitle")}
        titleId="lists-trends-title"
        items={topExploreTrends}
        onAction={() => handleNavigate("Explorar")}
      />
      <FeaturedSourcesPanel
        title={t("lists.sourcesThatFeedListsTitle")}
        titleId="lists-featured-sources"
        items={featuredSources}
        headerActionLabel={t("lists.goToReadLater")}
        headerActionIcon="fa-solid fa-list-check"
        onHeaderAction={() => handleOpenList("ver-mas-tarde")}
        onItemClick={handleOpenProfile}
      />
    </>
  );
}
