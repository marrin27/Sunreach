import StandardAside from "@/components/aside/StandardAside";
import styles from "./ProfileAside.module.css";
import { useI18n } from "@/i18n/I18nContext";
import { buildProfileAsideTrends, mapRelatedUsers } from "./profileAsideModel";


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
  const trendItems = buildProfileAsideTrends();

  return (
    <StandardAside
      search={{ onSubmit: onAsideSearchSubmit }}
      trend={{
        title: t("feed.trendsTitle", {}, "Tendencias"),
        titleId: "profile-trends-title",
        items: trendItems,
        onAction: () => onNavigate?.("Explorar"),
      }}
      sources={{
        title: t("aside.relatedUsersTitle", {}, "Usuarios relacionados"),
        titleId: "profile-featured-sources-title",
        items: relatedUsers,
        headerActionLabel: t("common.viewAll", {}, "Ver todo"),
        headerActionIcon: "fa-solid fa-user-group",
        onHeaderAction: () => onNavigate?.("Siguiendo"),
        onItemClick: (recommended) => onOpenProfile?.(recommended),
        className: styles.relatedPanel,
      }}
    />
  );
}