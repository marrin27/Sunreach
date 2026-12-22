import StandardAside from "@/components/aside/StandardAside";
import { useI18n } from "@/i18n/I18nContext";
import { NAV_DESTINATIONS } from "@/application/navigation/sections";

/**
 * Aside for History.
 *
 * @param {Object} props - Aside props.
 * @param {Array<Object>} props.topExploreTrends - Trend panel items.
 * @param {Array<Object>} props.featuredSources - Featured source profiles.
 * @param {boolean} props.featuredSourcesError - Whether featured sources failed to load.
 * @param {Function} props.onAsideSearchSubmit - Aside search submit callback.
 * @param {Function} props.onNavigate - Section navigation callback.
 * @param {Function} props.onOpenProfile - Source item click callback.
 * @returns {import("react").ReactElement} History aside.
 */
export default function HistoryAside({
  topExploreTrends,
  featuredSources,
  featuredSourcesError,
  onAsideSearchSubmit,
  onNavigate,
  onOpenProfile,
}) {
  const { t } = useI18n();
  return (
    <StandardAside
      search={{ onSubmit: onAsideSearchSubmit }}
      trend={{
        title: t("history.followedTrendsTitle", {}, "Trends you follow"),
        titleId: "history-trends-title",
        items: topExploreTrends,
        onAction: () => onNavigate(NAV_DESTINATIONS.EXPLORE),
      }}
      sources={{
        title: t("explore.featuredSourcesTitle", {}, "Featured sources"),
        titleId: "history-featured-sources-title",
        items: featuredSources,
        error: featuredSourcesError,
        headerActionLabel: t("common.viewAllRecommendations", {}, "View all recommendations"),
        onHeaderAction: () => onNavigate(NAV_DESTINATIONS.EXPLORE),
        onItemClick: onOpenProfile,
      }}
    />
  );
}
