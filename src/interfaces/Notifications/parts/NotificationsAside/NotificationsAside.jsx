import AsideSearch from "../../../../components/aside/AsideSearch";
import { TrendPanel } from "../../../../components/aside/TrendPanel";
import FeaturedSourcesPanel from "../../../../components/aside/FeaturedSourcesPanel";
import styles from "./NotificationsAside.module.css";
import { useI18n } from "../../../../shared/contexts/I18nContext";

export default function NotificationsAside({
  topExploreTrends,
  notificationSources,
  onAsideSearchSubmit,
  onNavigate,
  onOpenProfile,
}) {
  const { t } = useI18n();
  return (
    <>
      <AsideSearch className={styles.asideSearch} onSubmit={onAsideSearchSubmit} />
      <TrendPanel
        title={t("notifications.followedTrendsTitle", {}, "Tendencias que sigues")}
        titleId="notifications-trends-title"
        items={topExploreTrends}
        onAction={() => onNavigate("Explorar")}
      />
      <FeaturedSourcesPanel
        title={t("notifications.sourcesTitle", {}, "Fuentes que te mantienen al día")}
        titleId="notifications-featured-sources"
        items={notificationSources}
        headerActionLabel={t("notifications.manageLists", {}, "Gestionar listas")}
        headerActionIcon="fa-solid fa-list-check"
        onHeaderAction={() => onNavigate(t("nav.items.lists", {}, "Listas"))}
        onItemClick={(profile) => onOpenProfile(null, profile)}
      />
    </>
  );
}
