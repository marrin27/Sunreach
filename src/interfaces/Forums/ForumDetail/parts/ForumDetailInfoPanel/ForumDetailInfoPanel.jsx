import TagChip from "../../../../../components/uiUtils/TagChip";
import ProfileActionGroup from "../../../../../components/uiUtils/ProfileActionGroup";
import { formatCreatedMonthYear } from "../../../../../shared/utils/date";
import { formatNumber } from "../../../../../shared/utils/numbers";
import { useI18n } from "../../../../../shared/contexts/I18nContext";
import styles from "./ForumDetailInfoPanel.module.css";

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
  const membersPreview = forum.members.slice(0, 5);
  const currentRoleLabel =
    currentMemberRole === "admin"
      ? t("forums.roles.admin", {}, "Admin")
      : currentMemberRole === "moderator"
        ? t("forums.roles.moderators", {}, "Moderadores")
        : currentMemberRole === "member"
          ? t("forums.roles.members", {}, "Miembros")
          : currentMemberRole;

  return (
    <div className={styles.infoPanel}>
      <div className={styles.detailIdentityRow}>
        <h1 className={styles.detailName}>{forum.title}</h1>
        {currentRoleLabel ? <TagChip label={currentRoleLabel} variant="static" /> : null}
      </div>
      <p className={styles.detailDescription}>{forum.description}</p>
      <p className={styles.detailMetaInfo}>
        <span className={styles.detailMetaInfoItem}>
          <i className="fa-regular fa-calendar" aria-hidden="true"></i>
          {formatCreatedMonthYear(forum.createdAt)}
        </span>
        <span className={styles.detailMetaInfoItem}>
          <i className="fa-solid fa-user" aria-hidden="true"></i>
          {forum.createdBy?.handle}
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
              key={`${forum.id}-${member.handle}`}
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
            <strong>{formatNumber(forum.memberCount)}</strong>
            <span>{t("forums.members", {}, "miembros")}</span>
          </span>
        </div>
        <div className={styles.entityProfile}>
          <div className={styles.headerActionsWrap}>
            <ProfileActionGroup
              notificationsEnabled={notificationsEnabled}
              onToggleNotifications={onToggleNotifications}
              notificationsAriaLabel={t("forums.enableNotifications", {}, "Activar notificaciones del foro")}
              menuItems={forumMenuItems}
              menuAriaLabel={t("forums.optionsMenu", {}, "Opciones del foro")}
              primaryLabel={isCurrentUserMember ? t("forums.leave", {}, "Abandonar") : t("forums.join", {}, "Unirme")}
              onPrimaryAction={() => onToggleMembership?.(forum.id)}
              primaryActive={isCurrentUserMember}
              primaryAriaLabel={isCurrentUserMember ? t("forums.leaveAria", {}, "Abandonar foro") : t("forums.joinAria", {}, "Unirme al foro")}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
