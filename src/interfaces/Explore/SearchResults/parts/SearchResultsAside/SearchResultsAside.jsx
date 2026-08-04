import StandardAside from "@/components/aside/StandardAside";
import { useI18n } from "@/i18n/I18nContext";

/**
 * Aside for SearchResults.
 *
 * Mirrors TrendDetail: only the featured-sources block, no search or trends,
 * since the person is already inside a search context.
 *
 * @param {Object} props - Aside props.
 * @param {Array<Object>} props.featuredSources - Featured source profiles.
 * @param {Function} props.onItemClick - Source item click callback.
 * @returns {import("react").ReactElement} SearchResults aside.
 */
export default function SearchResultsAside({ featuredSources, onItemClick }) {
  const { t } = useI18n();
  return (
    <StandardAside
      sources={{
        title: t("explore.featuredSourcesTitle", {}, "Fuentes destacadas"),
        titleId: "explore-search-featured-sources-title",
        items: featuredSources,
        headerActionLabel: t("common.viewAllRecommendations", {}, "Ver todas las recomendaciones"),
        onItemClick,
      }}
    />
  );
}
