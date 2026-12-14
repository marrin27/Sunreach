import Avatar from "@/components/users/Avatar";
import TagChip from "@/components/tags/TagChip";
import { formatNumber } from "@/utils/numbers";
import { useI18n } from "@/i18n/I18nContext";
import EmptyState from "@/components/feedback/EmptyState";

import styles from "./ForumList.module.css";

/**
 * Renders forum cards for overview/search tabs.
 *
 * The entire card opens forum detail; member avatars stop propagation and open
 * profiles directly.
 *
 * @param {Object} props - List props.
 * @param {Array<Object>} props.forums - Forum entities to render.
 * @param {Function} props.getCurrentRoleLabel - Role chip label resolver.
 * @param {Function} props.handleOpenForumDetail - Opens forum detail.
 * @param {Function} props.handleOpenProfile - Opens a member profile.
 * @param {boolean} [props.showRoleChip=false] - Whether to show current-user role chips.
 * @param {boolean} [props.isLoading=false] - Shows a loading status instead of the empty state while forums load.
 * @returns {import("react").ReactElement} Forum card list.
 */
export default function ForumList({
  forums,
  getCurrentRoleLabel,
  handleOpenForumDetail,
  handleOpenProfile,
  showRoleChip = false,
  isLoading = false,
  emptyMessage,
  emptyActionLabel,
  onEmptyAction,
}) {
  const { t } = useI18n();

  if (isLoading && !forums.length) {
    return <p role="status">{t("messages.loadingContent", {}, "Loading content...")}</p>;
  }

  if (!forums.length) {
    return (
      <EmptyState
        icon="fa-solid fa-people-group"
        iconLabel={t("forums.emptyIconAria", {}, "Forums")}
        title={emptyMessage ?? t("forums.emptyGeneric", {}, "No forums to show yet.")}
        description={t("forums.emptyDescription", {}, "Browse suggested forums to find communities you'd like to join.")}
        actionLabel={emptyActionLabel}
        onAction={onEmptyAction}
      />
    );
  }

  return (
    <ul className={styles.forumList}>
      {forums.map((forum) => {
        const avatarMembers = forum.members.slice(0, 5);
        const roleLabel = showRoleChip ? getCurrentRoleLabel(forum) : null;

        return (
          <li key={forum.id} className={styles.forumCard}>
            <div
              className={styles.forumCardButton}
              role="button"
              tabIndex={0}
              onClick={() => handleOpenForumDetail(forum.id)}
              onKeyDown={(event) => {
                if (event.key === "Enter" || event.key === " ") {
                  event.preventDefault();
                  handleOpenForumDetail(forum.id);
                }
              }}
            >
              <div className={styles.forumBanner}>
                <img src={forum.bannerUrl} alt={forum.bannerAlt ?? ""} loading="lazy" />
              </div>
              <div className={styles.forumHeader}>
                <div className={styles.forumTitleBlock}>
                  <div className={styles.forumTitleRow}>
                    <h3 className={styles.forumTitle}>{forum.title}</h3>
                    {roleLabel ? <TagChip label={roleLabel} variant="static" /> : null}
                  </div>
                  <div className={styles.forumMembersRow}>
                    <p className={styles.forumMeta}>
                      {t("forums.memberCount", { count: formatNumber(forum.memberCount), pluralCount: Number(forum.memberCount) }, "{{count}} members")}
                    </p>
                    <div className={styles.memberAvatars} role="group">
                      {avatarMembers.map((member) => (
                        <button
                          key={`${forum.id}-${member.handle}`}
                          type="button"
                          className={styles.memberAvatarButton}
                          onClick={(event) => {
                            event.stopPropagation();
                            handleOpenProfile(member.profile);
                          }}
                        >
                          <Avatar
                            avatarUrl={member.profile?.avatarUrl}
                            displayName={member.profile?.displayName}
                            handle={member.profile?.handle ?? member.handle}
                            className={styles.memberAvatar}
                          />
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
              <p className={styles.forumDescription}>{forum.description}</p>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
