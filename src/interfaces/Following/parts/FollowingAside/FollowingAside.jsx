import StandardAside from "@/components/aside/StandardAside";
import { useI18n } from "@/i18n/I18nContext";
import { NAV_DESTINATIONS } from "@/application/navigation/sections";

/**
 * Aside for Following.
 *
 * Standard search + trends + featured-sources composition — same shape as
 * every other aside in the app. Suggested profiles show handle, display
 * name, avatar, and bio, sourced from the canonical user repository; nothing
 * hand-authored here.
 *
 * @param {Object} props
 * @param {Array<Object>} props.topExploreTrends - Trend panel items.
 * @param {Array<Object>} props.suggestedSources - Suggested profiles (handle, displayName, initials, avatarUrl, description).
 * @param {Function} props.onNavigate - Section navigation callback.
 * @param {Function} props.onOpenProfile - Profile open callback.
 * @param {Function} props.onAsideSearchSubmit - Global search callback.
 * @returns {JSX.Element}
 */
export default function FollowingAside({
  topExploreTrends,
  suggestedSources,
  onNavigate,
  onOpenProfile,
  onAsideSearchSubmit,
}) {
  const { t } = useI18n();
  return (
    <StandardAside
      search={{ onSubmit: onAsideSearchSubmit }}
      trend={{
        title: t("following.relatedTrendsTitle", {}, "Related trends"),
        titleId: "following-trends-title",
        items: topExploreTrends,
        onAction: () => onNavigate(NAV_DESTINATIONS.EXPLORE),
      }}
      sources={{
        title: t("following.suggestionsTitle", {}, "Suggestions to follow"),
        titleId: "following-suggestions-title",
        items: suggestedSources,
        headerActionLabel: t("following.exploreSources", {}, "Explore sources"),
        headerActionIcon: "fa-solid fa-users",
        onHeaderAction: () => onNavigate(NAV_DESTINATIONS.EXPLORE),
        onItemClick: onOpenProfile,
      }}
    />
  );
}
