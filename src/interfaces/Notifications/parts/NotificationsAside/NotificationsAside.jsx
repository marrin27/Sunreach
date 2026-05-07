import AsideSearch from "../../../../components/aside/AsideSearch";
import { TrendPanel } from "../../../../components/aside/TrendPanel";
import FeaturedSourcesPanel from "../../../../components/aside/FeaturedSourcesPanel";
import styles from "./NotificationsAside.module.css";
import { useI18n } from "../../../../contexts/I18nContext";

/**
 * Aside rail for Notifications.
 *
 * The blocks intentionally mirror the shared aside pattern used outside Explore:
 * search, trends, and featured sources. Data comes from the Notifications
 * controller so this part remains a rendering boundary rather than a repository
 * consumer.
 *
 * @param {Object} props - Aside props.
 * @param {Array<Object>} props.topExploreTrends - Trend panel items.
 * @param {Array<Object>} props.notificationSources - Featured source profiles.
 * @param {Function} props.onAsideSearchSubmit - Aside search submit callback.
 * @param {Function} props.onNavigate - Section navigation callback.
 * @param {Function} props.onOpenProfile - Profile navigation callback.
 * @returns {import("react").ReactElement} Notifications aside content.
 */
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
