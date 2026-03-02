import threeColumnStyles from "../../../../shared/styles/ThreeColumnLayout.module.css";
import AsideSearch from "../../../../components/aside/AsideSearch";
import { TrendPanel } from "../../../../components/aside/TrendPanel";
import FeaturedSourcesPanel from "../../../../components/aside/FeaturedSourcesPanel";
import styles from "./NotificationsAside.module.css";

export default function NotificationsAside({
  asideRef,
  topExploreTrends,
  notificationSources,
  onAsideSearchSubmit,
  onNavigate,
  onOpenProfile,
}) {
  return (
    <aside
      ref={asideRef}
      className={`${threeColumnStyles.threeColumnAside} ${styles.asideRail}`.trim()}
      aria-label="Panel de contexto"
    >
      <div className={threeColumnStyles.threeColumnAsideInner} data-aside-inner>
        <AsideSearch className={styles.asideSearch} onSubmit={onAsideSearchSubmit} />
        <TrendPanel
          title="Tendencias que sigues"
          titleId="notifications-trends-title"
          items={topExploreTrends}
          onAction={() => onNavigate("Explorar")}
        />
        <FeaturedSourcesPanel
          title="Fuentes que te mantienen al día"
          titleId="notifications-featured-sources"
          items={notificationSources}
          headerActionLabel="Gestionar listas"
          headerActionIcon="fa-solid fa-list-check"
          onHeaderAction={() => onNavigate("Listas")}
          onItemClick={(profile) => onOpenProfile(null, profile)}
        />
      </div>
    </aside>
  );
}
