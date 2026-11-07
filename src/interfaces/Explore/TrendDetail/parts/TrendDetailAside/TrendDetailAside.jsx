import StandardAside from "@/components/aside/StandardAside";
import { useI18n } from "@/i18n/I18nContext";

/**
 * Aside for TrendDetail.
 *
 * Deliberately shows only the featured-sources block — no search or trends —
 * since the person is already inside a specific trend's conversation.
 *
 * @param {Object} props - Aside props.
 * @param {Array<Object>} props.featuredSources - Featured source profiles.
 * @param {boolean} props.featuredSourcesError - Whether featured sources failed to load.
 * @param {Function} props.onOpenProfile - Source item click callback.
 * @returns {import("react").ReactElement} TrendDetail aside.
 */
export default function TrendDetailAside({ featuredSources, featuredSourcesError, onOpenProfile }) {
  const { t } = useI18n();
  return (
    <StandardAside
      sources={{
        title: t("explore.featuredSourcesTitle", {}, "Fuentes destacadas"),
        titleId: "trend-detail-featured-sources-title",
        items: featuredSources,
        error: featuredSourcesError,
        headerActionLabel: t("explore.viewAllRecommendations", {}, "View all recommendations"),
        onItemClick: onOpenProfile,
      }}
    />
  );
}
