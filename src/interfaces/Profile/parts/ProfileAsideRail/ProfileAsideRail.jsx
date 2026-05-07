import AsideSearch from "../../../../components/aside/AsideSearch";
import FeaturedSourcesPanel from "../../../../components/aside/FeaturedSourcesPanel";
import { TrendPanel } from "../../../../components/aside/TrendPanel";
import styles from "./ProfileAsideRail.module.css";
import { useI18n } from "../../../../contexts/I18nContext";
import {
  buildProfileAsideTrends,
  mapRelatedProfiles,
} from "./profileAsideRailModel";

/**
 * Aside rail for Profile.
 *
 * Mirrors the standard non-Explore aside structure: search, trends, and related
 * profiles. The rail derives related profiles from the current profile but keeps
 * navigation owned by the page controller.
 *
 * @param {Object} props - Aside props.
 * @param {Object} props.profile - Current profile entity.
 * @param {Object} props.layoutStyles - Page layout styles for shared spacing.
 * @param {Function} props.onSearchSubmit - Search submit callback.
 * @param {Function} props.onOpenProfile - Related-profile navigation callback.
 * @param {Function} props.onNavigate - Section navigation callback.
 * @returns {import("react").ReactElement} Profile aside rail.
 */
export default function ProfileAsideRail({
  profile,
  layoutStyles,
  onSearchSubmit,
  onOpenProfile,
  onNavigate,
}) {
  const { t } = useI18n();
  const relatedProfiles = mapRelatedProfiles(profile);
  const trendItems = buildProfileAsideTrends();

  return (
    <>
      <AsideSearch className={layoutStyles?.layoutAsideSearch} onSubmit={onSearchSubmit} />
      <TrendPanel
        title={t("feed.trendsTitle", {}, "Tendencias")}
        titleId="profile-trends-title"
        items={trendItems}
        onAction={() => onNavigate?.("Explorar")}
      />
      <FeaturedSourcesPanel
        title={t("aside.relatedProfilesTitle", {}, "Perfiles relacionados")}
        titleId="profile-featured-sources-title"
        items={relatedProfiles}
        headerActionLabel={t("common.viewAll", {}, "Ver todo")}
        headerActionIcon="fa-solid fa-user-group"
        onHeaderAction={() => onNavigate?.("Siguiendo")}
        onItemClick={(recommended) => onOpenProfile?.(recommended)}
        className={styles.relatedPanel}
      />
    </>
  );
}
