import StandardAside from "@/components/aside/StandardAside";
import { useI18n } from "@/i18n/I18nContext";

/**
 * Aside for Settings.
 *
 * @param {Object} props - Aside props.
 * @param {Array<Object>} props.topExploreTrends - Trend panel items.
 * @param {Array<Object>} props.featuredSources - Featured source profiles.
 * @param {Function} props.onAsideSearchSubmit - Aside search submit callback.
 * @param {Function} props.onNavigate - Section navigation callback.
 * @param {Function} props.onFeaturedSourceClick - Source item click callback.
 * @returns {import("react").ReactElement} Settings aside.
 */
export default function SettingsAside({
  topExploreTrends,
  featuredSources,
  onAsideSearchSubmit,
  onNavigate,
  onOpenProfile,
}) {
  const { t } = useI18n();
  return (
    <StandardAside
      search={{ onSubmit: onAsideSearchSubmit }}
      trend={{
        title: t("settings.trendsTitle", {}, "Trends you follow"),
        titleId: "settings-trends-title",
        items: topExploreTrends,
        onAction: () => onNavigate(t("nav.items.explore", {},"Explore")),
      }}
      sources={{
        title: t("settings.featuredSourcesTitle", {}, "Featured Sources"),
        titleId: "settings-featured-sources-title",
        items: featuredSources,
        headerActionLabel: t("settings.viewLists", {}, "View lists"),
        onHeaderAction: () => onNavigate("Lists"),
        onItemClick: onOpenProfile,
      }}
    />
  );
}
