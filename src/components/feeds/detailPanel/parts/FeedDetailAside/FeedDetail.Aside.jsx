import StandardAside from "@/components/aside/StandardAside";
import { useI18n } from "@/i18n/I18nContext";
import { buildFeedDetailAsideTrends, buildFeedDetailFeaturedSources } from "./feedDetailAsideModel";

/**
 * Aside for FeedDetailPanel's standalone route shell.
 *
 * @param {Object} props
 * @param {string} [props.searchClassName] - Extra class for the search block.
 * @param {Function} props.onAsideSearchSubmit - Aside search submit callback.
 * @param {Function} props.onNavigate - Section navigation callback.
 * @param {Function} props.onOpenProfile - Profile navigation callback.
 * @returns {import("react").ReactElement}
 */
export default function FeedDetailAside({ searchClassName, onAsideSearchSubmit, onNavigate, onOpenProfile }) {
  const { t } = useI18n();

  return (
    <StandardAside
      search={{ onSubmit: onAsideSearchSubmit, className: searchClassName }}
      trend={{
        title: t("feed.trendsTitle", {}, "Tendencias"),
        titleId: "feed-detail-trends-title",
        items: buildFeedDetailAsideTrends(),
        onAction: () => onNavigate(t("nav.items.explore", {}, "Explorar")),
      }}
      sources={{
        title: t("feed.featuredSourcesTitle", {}, "Fuentes destacadas"),
        titleId: "feed-detail-featured-sources-title",
        items: buildFeedDetailFeaturedSources(),
        headerActionLabel: t("search.people", {}, "Ver perfiles"),
        headerActionIcon: "fa-solid fa-user-group",
        onHeaderAction: () => onNavigate(t("nav.items.following", {}, "Siguiendo")),
        onItemClick: onOpenProfile,
      }}
    />
  );
}