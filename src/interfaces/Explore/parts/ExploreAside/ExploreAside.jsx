import StandardAside from "@/components/aside/StandardAside";
import { useI18n } from "@/i18n/I18nContext";

/**
 * Aside for Explore.
 *
 * @param {Object} props
 * @param {Array<Object>} props.featuredSources - Featured source profiles.
 * @param {boolean} props.featuredSourcesError - Whether featured sources failed to load.
 * @param {Function} props.onAsideSearchSubmit - Aside search submit callback.
 * @param {Function} props.onOpenProfile - Profile navigation callback.
 * @returns {import("react").ReactElement}
 */
export default function ExploreAside({
  featuredSources,
  featuredSourcesError,
  onAsideSearchSubmit,
  onOpenProfile,
}) {
  const { t } = useI18n();

  return (
    <StandardAside
      search={{ onSubmit: onAsideSearchSubmit }}
      sources={{
        title: t("explore.featuredSourcesTitle", {}, "Fuentes destacadas"),
        titleId: "explore-featured-sources-title",
        items: featuredSources,
        error: featuredSourcesError,
        headerActionLabel: t("explore.viewAllRecommendations", {}, "View all recommendations"),
        onItemClick: onOpenProfile,
      }}
    />
  );
}