import TagChip from "@/components/uiUtils/TagChip";
import ProfileActionGroup from "@/components/uiUtils/ProfileActionGroup/ProfileActionGroup";
import { formatCreatedMonthYear } from "@/utils/date";
import { formatNumber } from "@/utils/numbers";
import { useI18n } from "@/i18n/I18nContext";
import { getForumRoleLabel } from "../../../model/forumRoleLabels";
import styles from "./ForumDetailInfoPanel.module.css";

/**
 * Renders forum identity, metadata, membership actions, and highlighted members.
 *
 * Role labels and menu items are derived by the controller so this panel does
 * not duplicate permission rules.
 *
 * @param {Object} props - Info panel props.
 * @param {Object} props.forum - Active forum entity.
 * @param {string|null} props.currentMemberRole - Current user's role in the forum.
 * @param {boolean} props.isCurrentUserMember - Whether the current user belongs to the forum.
 * @param {boolean} props.notificationsEnabled - Notification toggle state.
 * @param {Function} props.onToggleNotifications - Notification toggle callback.
 * @param {Function} props.onToggleMembership - Membership toggle callback.
 * @param {Function} props.onOpenProfile - Profile navigation callback.
 * @param {Array<Object>} props.forumMenuItems - Secondary forum menu items.
 * @returns {import("react").ReactElement} Forum info panel.
 */
export function ForumDetailInfoPanel({
  forum,
  currentMemberRole,
  isCurrentUserMember,
  notificationsEnabled,
  onToggleNotifications,
  onToggleMembership,
  onOpenProfile,
  forumMenuItems,
}) {
  const { t } = useI18n();
  const membersPreview = Array.isArray(forum?.members) ? forum.members.slice(0, 5) : [];
  const currentRoleLabel = getForumRoleLabel(currentMemberRole, t);

  return (
    <div className={styles.infoPanel}>
      <div className={styles.detailIdentityRow}>
        <h1 className={styles.detailName}>{forum?.title}</h1>
        {currentRoleLabel ? <TagChip label={currentRoleLabel} variant="static" /> : null}
      </div>
      <p className={styles.detailDescription}>{forum?.description}</p>
      <p className={styles.detailMetaInfo}>
        <span className={styles.detailMetaInfoItem}>
          <i className="fa-regular fa-calendar" aria-hidden="true"></i>
          {forum?.createdAt ? formatCreatedMonthYear(forum.createdAt) : null}
        </span>
        <span className={styles.detailMetaInfoItem}>
          <i className="fa-solid fa-user" aria-hidden="true"></i>
          {forum?.createdBy?.handle}
        </span>
      </p>
      <div className={styles.headerActionsRow}>
        <div
          className={styles.memberAvatars}
          role="group"
          aria-label={`${t("forums.featuredMembers", {}, "Miembros destacados")}: ${membersPreview
            .map((member) => member.profile?.displayName)
            .filter(Boolean)
            .join(", ")}`}
        >
          {membersPreview.map((member, index) => (
            <button
              key={member.handle ? `${forum?.id}-${member.handle}` : `${forum?.id}-${index}`}
              type="button"
              className={styles.memberAvatarButton}
              onClick={() => onOpenProfile?.(member.profile)}
              style={{ "--avatar-index": index }}
            >
              {member.profile?.avatarUrl ? (
                <img
                  className={styles.memberAvatar}
                  src={member.profile.avatarUrl}
                  alt={member.profile.displayName}
                  loading="lazy"
                />
              ) : (
                <span className={styles.memberListAvatar} aria-hidden="true" />
              )}
            </button>
          ))}
          <span className={styles.memberCountButton}>
            <strong>{formatNumber(forum?.memberCount ?? 0)}</strong>
            <span>{t("forums.members", {}, "miembros")}</span>
          </span>
        </div>
        <div className={styles.entityProfile}>
          <div className={styles.headerActionsWrap}>
            <ProfileActionGroup
              notificationsEnabled={notificationsEnabled}
              onToggleNotifications={onToggleNotifications}
              notificationsAriaLabel={t("forums.enableNotifications", {}, "Enable forum notifications")}
              menuItems={forumMenuItems}
              menuAriaLabel={t("forums.optionsMenu", {}, "Forum options")}
              primaryLabel={isCurrentUserMember ? t("forums.leave", {}, "Abandonar") : t("forums.join", {}, "Unirme")}
              onPrimaryAction={() => onToggleMembership?.(forum?.id)}
              primaryActive={isCurrentUserMember}
              primaryAriaLabel={isCurrentUserMember ? t("forums.leaveAria", {}, "Abandonar forum") : t("forums.joinAria", {}, "Unirme al forum")}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
