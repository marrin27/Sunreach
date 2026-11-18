import StandardAside from "@/components/aside/StandardAside";
import { useI18n } from "@/i18n/I18nContext";
import { NAV_DESTINATIONS } from "@/application/navigation/sections";
import { useFeaturedSources } from "@/features/user";
import useTopExploreTrends from "@/features/explore/hooks/useTopExploreTrends";

/**
 * Aside for PostDetailPanel's standalone route shell.
 *
 * @param {Object} props
 * @param {string} [props.searchClassName] - Extra class for the search block.
 * @param {Function} props.onAsideSearchSubmit - Aside search submit callback.
 * @param {Function} props.onNavigate - Section navigation callback.
 * @param {Function} props.onOpenProfile - Profile navigation callback.
 * @returns {import("react").ReactElement}
 */
export default function PostDetailAside({ searchClassName, onAsideSearchSubmit, onNavigate, onOpenProfile }) {
  const { t } = useI18n();
  const { featuredSources, error: featuredSourcesError } = useFeaturedSources();

  const trendItems = useTopExploreTrends();

  return (
    <StandardAside
      search={{ onSubmit: onAsideSearchSubmit, className: searchClassName }}
      trend={{
        title: t("post.trendsTitle", {}, "Trends"),
        titleId: "post-detail-trends-title",
        items: trendItems,
        onAction: () => onNavigate(NAV_DESTINATIONS.EXPLORE),
      }}
      sources={{
        title: t("post.featuredSourcesTitle", {}, "Fuentes destacadas"),
        titleId: "post-detail-featured-sources-title",
        items: featuredSources,
        error: featuredSourcesError,
        headerActionLabel: t("search.people", {}, "View profiles"),
        headerActionIcon: "fa-solid fa-user-group",
        onHeaderAction: () => onNavigate(NAV_DESTINATIONS.FOLLOWING),
        onItemClick: onOpenProfile,
      }}
    />
  );
}