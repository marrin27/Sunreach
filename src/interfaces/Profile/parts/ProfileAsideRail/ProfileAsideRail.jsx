import AsideSearch from "../../../../components/aside/AsideSearch";
import FeaturedSourcesPanel from "../../../../components/aside/FeaturedSourcesPanel";
import { TrendPanel } from "../../../../components/aside/TrendPanel";
import threeColumnStyles from "../../../../shared/layout/ThreeColumnLayout.module.css";
import styles from "./ProfileAsideRail.module.css";
import {
  buildProfileAsideTrends,
  mapRelatedProfiles,
} from "./ProfileAsideRail.logic";

export default function ProfileAsideRail({
  asideRef,
  profile,
  layoutStyles,
  profileMenuItems,
  onSearchSubmit,
  onOpenProfile,
  onNavigate,
}) {
  const relatedProfiles = mapRelatedProfiles(profile);
  const trendItems = buildProfileAsideTrends();

  return (
    <aside
      ref={asideRef}
      className={`${threeColumnStyles.threeColumnAside} ${styles.profileAsideRail}`.trim()}
      aria-label="Contexto del perfil"
    >
      <div className={threeColumnStyles.threeColumnAsideInner} data-aside-inner>
        <AsideSearch className={layoutStyles?.layoutAsideSearch} onSubmit={onSearchSubmit} />
        <TrendPanel
          title="Tendencias"
          titleId="profile-trends-title"
          items={trendItems}
          onAction={() => onNavigate?.("Explorar")}
        />
        <FeaturedSourcesPanel
          title="Perfiles relacionados"
          titleId="profile-featured-sources-title"
          items={relatedProfiles}
          headerActionLabel="Ver todo"
          headerActionIcon="fa-solid fa-user-group"
          onHeaderAction={() => onNavigate?.("Siguiendo")}
          onItemClick={(recommended) => onOpenProfile?.(recommended)}
          className={styles.relatedPanel}
        />
      </div>
    </aside>
  );
}
