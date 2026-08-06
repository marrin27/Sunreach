import StandardAside from "@/components/aside/StandardAside";
import { useI18n } from "@/i18n/I18nContext";
import { buildExploreAsideTrends, mapCommunityVoicesToSources } from "./exploreAsideModel";

/**
 * Aside for Explore.
 *
 * @param {Object} props
 * @param {Array<Object>} props.communityVoices - Raw community voice entities.
 * @param {Function} props.onAsideSearchSubmit - Aside search submit callback.
 * @param {Function} props.onOpenProfile - Profile navigation callback.
 * @returns {import("react").ReactElement}
 */
export default function ExploreAside({ communityVoices, onAsideSearchSubmit, onOpenProfile }) {
  const { t } = useI18n();

  return (
    <StandardAside
      search={{ onSubmit: onAsideSearchSubmit }}
      sources={{
        title: t("explore.featuredSourcesTitle", {}, "Fuentes destacadas"),
        titleId: "explore-featured-sources-title",
        items: mapCommunityVoicesToSources(communityVoices),
        headerActionLabel: t("explore.viewAllRecommendations", {}, "Ver todas las recomendaciones"),
        onItemClick: onOpenProfile,
      }}
    />
  );
}