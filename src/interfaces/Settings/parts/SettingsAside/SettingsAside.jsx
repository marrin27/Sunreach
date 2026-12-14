import StandardAside from "@/components/aside/StandardAside";
import { useI18n } from "@/i18n/I18nContext";
import { NAV_DESTINATIONS } from "@/application/navigation/sections";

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
        title: t("settings.trendsTitle", {}, "Neighborhood trends"),
        titleId: "settings-trends-title",
        items: topExploreTrends,
        onAction: () => onNavigate(NAV_DESTINATIONS.EXPLORE),
      }}
      sources={{
        title: t("settings.featuredSourcesTitle", {}, "Featured sources"),
        titleId: "settings-featured-sources-title",
        items: featuredSources,
        error: featuredSourcesError,
        headerActionLabel: t("settings.viewLists", {}, "View lists"),
        onHeaderAction: () => onNavigate(NAV_DESTINATIONS.LISTS),
        onItemClick: onOpenProfile,
      }}
    />
  );
}
