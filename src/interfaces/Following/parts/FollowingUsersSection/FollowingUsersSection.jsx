import AvatarPresenceIndicator, { VisuallyHidden } from "../../../../components/uiUtils/AvatarPresenceIndicator";
import styles from "./FollowingUsersSection.module.css";
import { useI18n } from "@/i18n/I18nContext";
import { formatDisplayHandle } from "../../../../utils/text";

/**
 * Renders the empty state shown when the user isn't following anyone yet.
 *
 * @param {object} props
 * @param {Function} [props.onDiscoverPeople] Callback to navigate to a discovery surface.
 * @returns {import("react").ReactElement}
 */
function EmptyFollowingState({ onDiscoverPeople }) {
  const { t } = useI18n();

  return (
    <div className={styles.emptyState}>
      <span className={styles.emptyIcon} aria-hidden="true">
        <i className="fa-solid fa-user-group"></i>
      </span>
      <h2 className={styles.emptyTitle}>
        {t("following.emptyTitle", {}, "Aún no sigues a nadie")}
      </h2>
      <p className={styles.emptyDescription}>
        {t(
          "following.emptyDescription",
          {},
          "Sigue perfiles para ver aquí sus novedades y activar avisos cuando publiquen."
        )}
      </p>
      {onDiscoverPeople ? (
        <button type="button" className={styles.emptyCta} onClick={onDiscoverPeople}>
          <i className="fa-solid fa-compass" aria-hidden="true"></i>
          {t("following.discoverPeople", {}, "Descubrir perfiles")}
        </button>
      ) : null}
    </div>
  );
}

/**
 * Renders the followed profile list and per-profile controls.
 *
 * @param {object} props
 * @param {Array<object>} props.profiles Profiles decorated with follow state.
 * @param {number} props.followingLimit Maximum followed profiles.
 * @param {boolean} props.showFollowLimitNotice Whether the limit notice is
 * visible.
 * @param {boolean} props.canFollowMore Whether follow actions are available.
 * @param {Function} props.hasFeedback Feedback lookup callback.
 * @param {Function} props.onRowClick Row click callback.
 * @param {Function} props.onOpenProfile Profile open callback.
 * @param {Function} props.onToggleNotifications Notification toggle callback.
 * @param {Function} props.onToggleFollowing Follow toggle callback.
 * @param {Function} [props.onDiscoverPeople] Callback fired from the empty-state CTA.
 * @returns {import("react").ReactElement} Profile list section.
 */
export default function FollowingUsersSection({
  profiles,
  isLoading = false,
  followingLimit,
  showFollowLimitNotice,
  canFollowMore,
  hasFeedback,
  onRowClick,
  onOpenProfile,
  onToggleNotifications,
  onToggleFollowing,
  onDiscoverPeople,
}) {
  const { t } = useI18n();
  const hasProfiles = profiles.length > 0;

  return (
    <div className={styles.followingTimeline}>
      <section className={styles.mainPanel} aria-label={t("following.followedUsers", {}, "Users are you following")}>
        {showFollowLimitNotice ? (
          <p className={styles.followLimitNotice} role="status">
            {t("following.limitReached", { limit: followingLimit }, `Has alcanzado el máximo de ${followingLimit} perfiles seguidos.`)}
          </p>
        ) : null}

        {isLoading ? (
                <div className={styles.loadingState} role="status" aria-live="polite">
                  {t("following.loading", {}, "Loading users...")}
                </div>
              ) : hasProfiles ? (
                <ul className={styles.profileList}>
            {profiles.map((profile) => (
              <li
                key={profile.id}
                className={styles.profileItem}
                data-row-flash={hasFeedback(profile.id, "following") ? "true" : "false"}
                onClick={(event) => onRowClick(event, profile)}
              >
                <button
                  type="button"
                  className={styles.profileIdentityButton}
                  onClick={() => onOpenProfile(profile)}
                >
                  <AvatarPresenceIndicator
                    className={styles.profileAvatarWrapper}
                    hasIndicator={profile.hasUnseenContent && profile.isFollowing}
                    indicatorLabel={t("following.hasNewPosts", { name: profile.displayName }, `${profile.displayName} tiene publicaciones nuevas`)}
                  >
                    {profile.avatarUrl ? (
                      <img
                        className={styles.profileAvatarImage}
                        src={profile.avatarUrl}
                        alt={t("following.avatarAlt", { name: profile.displayName }, `Avatar de ${profile.displayName}`)}
                        loading="lazy"
                      />
                    ) : (
                      <span
                        className={styles.profileAvatarInitials}
                        style={{ "--avatar-color": profile.avatarColor }}
                        aria-hidden="true"
                      >
                        {profile.initials}
                      </span>
                    )}

                  </AvatarPresenceIndicator>

                  <span className={styles.profileText}>
                    <span className={styles.profileName}>{profile.displayName}</span>
                    <span className={styles.profileHandle}>{formatDisplayHandle(profile.handle)}</span>
                    {profile.summary ? (
                      <span className={styles.profileSummary}>{profile.summary}</span>
                    ) : null}
                  </span>
                </button>

                <div className={styles.profileControls} data-following-control="true">
                  <button
                    type="button"
                    className={styles.profileToggle}
                    onClick={() => onToggleNotifications(profile.id)}
                    aria-pressed={profile.notificationsEnabled}
                    disabled={!profile.isFollowing}
                    data-active={profile.notificationsEnabled}
                    data-flash={hasFeedback(profile.id, "notifications") ? "true" : "false"}
                    data-following-control="true"
                  >
                    <i
                      className={`fa-solid ${
                        profile.notificationsEnabled ? "fa-bell" : "fa-bell-slash"
                      }`}
                      aria-hidden="true"
                    ></i>
                    <VisuallyHidden>
                      {profile.notificationsEnabled
                        ? t("following.disableAlerts", { name: profile.displayName }, `Desactivar avisos de ${profile.displayName}`)
                        : t("following.enableAlerts", { name: profile.displayName }, `Activar avisos de ${profile.displayName}`)}
                    </VisuallyHidden>
                  </button>

                  <button
                    type="button"
                    className={styles.profileFollowButton}
                    onClick={() => onToggleFollowing(profile.id)}
                    data-following={profile.isFollowing}
                    data-flash={hasFeedback(profile.id, "following") ? "true" : "false"}
                    data-following-control="true"
                    disabled={!profile.isFollowing && !canFollowMore}
                    aria-label={
                      profile.isFollowing
                        ? t("following.unfollowAria", { name: profile.displayName }, `Unfollow a ${profile.displayName}`)
                        : t("following.followAria", { name: profile.displayName }, `Seguir a ${profile.displayName}`)
                    }
                  >
                    <span className={styles.profileFollowLabelDefault} aria-hidden="true">
                      {profile.isFollowing ? t("following.following", {}, "Siguiendo") : t("following.follow", {}, "Seguir")}
                    </span>
                    {profile.isFollowing ? (
                      <span className={styles.profileFollowLabelHover} aria-hidden="true">
                        {t("following.unfollow", {}, "Unfollow")}
                      </span>
                    ) : null}
                    <VisuallyHidden>
                      {profile.isFollowing
                        ? t("following.unfollowAria", { name: profile.displayName }, `Unfollow a ${profile.displayName}`)
                        : t("following.followAria", { name: profile.displayName }, `Seguir a ${profile.displayName}`)}
                    </VisuallyHidden>
                  </button>
                </div>
              </li>
            ))}
                </ul>
              ) : (
                <EmptyFollowingState onDiscoverPeople={onDiscoverPeople} />
        )}
      </section>
    </div>
  );
}