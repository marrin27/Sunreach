import StandardAside from "@/components/aside/StandardAside";
import { useI18n } from "@/i18n/I18nContext";
import { NAV_DESTINATIONS } from "@/application/navigation/sections";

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