import StandardAside from "@/components/aside/StandardAside";
import { useI18n } from "@/i18n/I18nContext";

/**
 * Aside for Home.
 *
 * Standard search + trends + featured-sources composition, wired to the
 * Home controller's own data (not profile-derived recommendations).
 *
 * @param {Object} props - Aside props.
 * @param {Array<Object>} props.topExploreTrends - Trend panel items.
 * @param {Array<Object>} props.featuredSources - Featured source profiles.
 * @param {boolean} props.featuredSourcesError - Whether featured sources failed to load.
 * @param {Function} props.onAsideSearchSubmit - Aside search submit callback.
 * @param {Function} props.onOpenExplore - Trends "view all" callback.
 * @param {Function} props.onOpenSubscriptionsPanel - Sources "view all" callback.
 * @param {Function} props.onOpenFeaturedSourceProfile - Source item click callback.
 * @returns {import("react").ReactElement} Home aside.
 */
export default function HomeAside({
  topExploreTrends,
  featuredSources,
  featuredSourcesError,
  onAsideSearchSubmit,
  onOpenExplore,
  onOpenSubscriptionsPanel,
  onOpenProfile,
}) {
  const { t } = useI18n();
  return (
    <StandardAside
      search={{ onSubmit: onAsideSearchSubmit }}
      trend={{
        title: t("home.neighborhoodTrendsTitle", {}, "Neighborhood trends"),
        titleId: "home-trends-title",
        items: topExploreTrends,
        onAction: onOpenExplore,
      }}
      sources={{
        title: t("home.featuredSourcesTitle", {}, "Fuentes destacadas"),
        titleId: "home-featured-sources-title",
        items: featuredSources,
        error: featuredSourcesError,
        headerActionLabel: t("home.viewAllSources", {}, "View all"),
        onHeaderAction: onOpenSubscriptionsPanel,
        onItemClick: onOpenProfile,
      }}
    />
  );
}
