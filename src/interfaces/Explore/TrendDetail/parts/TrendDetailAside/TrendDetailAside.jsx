import StandardAside from "@/components/aside/StandardAside";
import { useI18n } from "@/i18n/I18nContext";

/**
 * Aside for TrendDetail.
 *
 * Deliberately shows only the featured-sources block — no search or trends —
 * since the person is already inside a specific trend's conversation.
 *
 * @param {Object} props - Aside props.
 * @param {Array<Object>} props.featuredVoices - Featured source profiles.
 * @param {Function} props.onOpenProfile - Source item click callback.
 * @returns {import("react").ReactElement} TrendDetail aside.
 */
export default function TrendDetailAside({ featuredVoices, onOpenProfile }) {
  const { t } = useI18n();
  return (
    <StandardAside
      sources={{
        title: t("explore.featuredSourcesTitle", {}, "Fuentes destacadas"),
        titleId: "trend-detail-featured-sources-title",
        items: featuredVoices,
        headerActionLabel: t("explore.viewAllRecommendations", {}, "Ver todas las recomendaciones"),
        onItemClick: onOpenProfile,
      }}
    />
  );
}
