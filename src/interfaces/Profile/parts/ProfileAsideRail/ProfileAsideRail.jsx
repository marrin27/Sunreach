import AsideSearch from "../../../../components/aside/AsideSearch";
import FeaturedSourcesPanel from "../../../../components/aside/FeaturedSourcesPanel";
import { TrendPanel } from "../../../../components/aside/TrendPanel";
import styles from "./ProfileAsideRail.module.css";
import { useI18n } from "../../../../shared/contexts/I18nContext";
import {
  buildProfileAsideTrends,
  mapRelatedProfiles,
} from "./ProfileAsideRail.logic";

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
