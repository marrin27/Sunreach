import StandardAside from "@/components/aside/StandardAside";
import { HISTORY_SOURCES } from "@/features/history/repositories/historyRepository";
import { useI18n } from "@/i18n/I18nContext";

/**
 * Aside for History.
 *
 * @param {Object} props - Aside props.
 * @param {Array<Object>} props.topExploreTrends - Trend panel items.
 * @param {Function} props.onAsideSearchSubmit - Aside search submit callback.
 * @param {Function} props.onNavigate - Section navigation callback.
 * @param {Function} props.onOpenProfile - Source item click callback.
 * @returns {import("react").ReactElement} History aside.
 */
export default function HistoryAside({ topExploreTrends, onAsideSearchSubmit, onNavigate, onOpenProfile }) {
  const { t } = useI18n();
  return (
    <StandardAside
      search={{ onSubmit: onAsideSearchSubmit }}
      trend={{
        title: t("history.followedTrendsTitle", {}, "Trends you follow"),
        titleId: "history-trends-title",
        items: topExploreTrends,
        onAction: () => onNavigate(t("nav.items.explore", {},"Explore")),
      }}
      sources={{
        title: t("history.sourcesTitle", {}, "Sources that keep you up to date"),
        titleId: "history-featured-sources",
        items: HISTORY_SOURCES,
        headerActionLabel: t("history.manageLists", {}, "Manage lists"),
        headerActionIcon: "fa-solid fa-list-check",
        onHeaderAction: () => onNavigate("Lists"),
        onItemClick: onOpenProfile,
      }}
    />
  );
}
