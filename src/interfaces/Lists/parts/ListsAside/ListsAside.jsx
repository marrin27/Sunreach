import StandardAside from "@/components/aside/StandardAside";
import { useI18n } from "@/i18n/I18nContext";
import { NAV_DESTINATIONS } from "@/application/navigation/sections";

/**
 * Aside panel for the Lists interface.
 *
 * Renders the standard aside with a global search input, trending topics, and
 * a featured-sources widget with a shortcut to the Watch Later list.
 *
 * @param {Object} props - Aside props.
 * @param {string} props.activeSection - Current active navigation section.
 * @param {Function} props.onAsideSearchSubmit - Global search submit handler.
 * @param {Function} props.rememberSnapshot - Saves scroll/state snapshot before navigating.
 * @param {Array<Object>} props.topExploreTrends - Trending topic items.
 * @param {Function} props.onNavigate - Section navigation callback.
 * @param {Array<Object>} props.featuredSources - Featured source items.
 * @param {Error|null} props.featuredSourcesError - Error loading featured sources.
 * @param {Function} props.handleOpenList - Opens a list by route id.
 * @param {Function} props.onOpenProfile - Opens a user profile.
 * @returns {import("react").ReactElement} Lists aside panel.
 */

export default function ListsAside({
  activeSection,
  onAsideSearchSubmit,
  rememberSnapshot,
  topExploreTrends,
  onNavigate,
  featuredSources,
  featuredSourcesError,
  handleOpenList,
  onOpenProfile,
}) {
  const { t } = useI18n();
  return (
    <StandardAside
      search={{
        activeSection,
        onSubmit: onAsideSearchSubmit,
        originView: "lists",
        onRememberState: () => rememberSnapshot(),
      }}
      trend={{
        title: t("home.neighborhoodTrendsTitle"),
        titleId: "lists-trends-title",
        items: topExploreTrends,
        onAction: () => onNavigate(NAV_DESTINATIONS.EXPLORE),
      }}
      sources={{
        title: t("lists.sourcesThatPostListsTitle"),
        titleId: "lists-featured-sources",
        items: featuredSources,
        error: featuredSourcesError,
        headerActionLabel: t("lists.goToReadLater"),
        headerActionIcon: "fa-solid fa-list-check",
        onHeaderAction: () => handleOpenList("ver-mas-tarde"),
        onItemClick: onOpenProfile,
      }}
    />
  );
}