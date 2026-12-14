import StandardAside from "@/components/aside/StandardAside";
import styles from "./ProfileAside.module.css";
import { useI18n } from "@/i18n/I18nContext";
import { mapRelatedUsers } from "./profileAsideModel";
import useTopExploreTrends from "@/features/explore/hooks/useTopExploreTrends";


/**
 * Aside for Profile.
 *
 * Mirrors the standard non-Explore aside structure: search, trends, and related
 * profiles. The rail derives related profiles from the current profile but keeps
 * navigation owned by the page controller.
 *
 * @param {Object} props - Aside props.
 * @param {Object} props.profile - Current profile entity.
 * @param {Function} props.onSearchSubmit - Search submit callback.
 * @param {Function} props.onOpenProfile - Related-profile navigation callback.
 * @param {Function} props.onNavigate - Section navigation callback.
 * @returns {import("react").ReactElement} Profile aside.
 */
export default function ProfileAside({ profile, onAsideSearchSubmit, onOpenProfile, onNavigate }) {
  const { t } = useI18n();
  const relatedUsers = mapRelatedUsers(profile);
  const trendItems = useTopExploreTrends();

  return (
    <StandardAside
      search={{ onSubmit: onAsideSearchSubmit }}
      trend={{
        title: t("post.trendsTitle", {}, "Trends"),
        titleId: "profile-trends-title",
        items: trendItems,
        onAction: () => onNavigate?.("Explore"),
      }}
      sources={{
        title: t("aside.relatedUsersTitle", {}, "Related Users"),
        titleId: "profile-featured-sources-title",
        items: relatedUsers,
        headerActionLabel: t("common.viewAll", {}, "View all"),
        headerActionIcon: "fa-solid fa-user-group",
        onHeaderAction: () => onNavigate?.("Following"),
        onItemClick: (recommended) => onOpenProfile?.(recommended),
        className: styles.relatedPanel,
      }}
    />
  );
}