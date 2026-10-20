import StandardAside from "@/components/aside/StandardAside";
import { useI18n } from "@/i18n/I18nContext";
import { NAV_DESTINATIONS } from "@/application/navigation/sections";


/**
 * aside for Notifications.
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
    <StandardAside
      search={{ onSubmit: onAsideSearchSubmit }}
      trend={{
        title: t("notifications.followedTrendsTitle", {}, "Trends you follow"),
        titleId: "notifications-trends-title",
        items: topExploreTrends,
        onAction: () => onNavigate(NAV_DESTINATIONS.EXPLORE),
      }}
      sources={{
        title: t("notifications.sourcesTitle", {}, "Sources that keep you up to date"),
        titleId: "notifications-featured-sources",
        items: notificationSources,
        headerActionLabel: t("notifications.manageLists", {}, "Manage lists"),
        headerActionIcon: "fa-solid fa-list-check",
        onHeaderAction: () => onNavigate(NAV_DESTINATIONS.LISTS),
        onItemClick: onOpenProfile,
      }}
    />
  );
}
