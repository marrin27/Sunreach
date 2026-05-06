import avatarIndicatorStyles from "../../../../styles/AvatarPresenceIndicator.module.css";
import styles from "./FollowingProfilesSection.module.css";
import { useI18n } from "../../../../contexts/I18nContext";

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
 * @returns {import("react").ReactElement} Profile list section.
 */
export default function FollowingProfilesSection({
  profiles,
  followingLimit,
  showFollowLimitNotice,
  canFollowMore,
  hasFeedback,
  onRowClick,
  onOpenProfile,
  onToggleNotifications,
  onToggleFollowing,
}) {
  const { t } = useI18n();
  return (
    <div className={styles.followingTimeline}>
      <section className={styles.mainPanel} aria-label={t("following.followedProfiles", {}, "Perfiles que sigues")}>
        {showFollowLimitNotice ? (
          <p className={styles.followLimitNotice} role="status">
            {t("following.limitReached", { limit: followingLimit }, `Has alcanzado el máximo de ${followingLimit} perfiles seguidos.`)}
          </p>
        ) : null}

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
                <span
                  className={`${avatarIndicatorStyles.wrapper} ${styles.profileAvatarWrapper}`.trim()}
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

                  {profile.hasUnseenContent && profile.isFollowing ? (
                    <>
                      <span className={avatarIndicatorStyles.indicator} aria-hidden="true"></span>
                      <span className={avatarIndicatorStyles.visuallyHidden}>
                        {t("following.hasNewPosts", { name: profile.displayName }, `${profile.displayName} tiene publicaciones nuevas`)}
                      </span>
                    </>
                  ) : null}
                </span>

                <span className={styles.profileText}>
                  <span className={styles.profileName}>{profile.displayName}</span>
                  <span className={styles.profileHandle}>{profile.handle}</span>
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
                  <span className={avatarIndicatorStyles.visuallyHidden}>
                    {profile.notificationsEnabled
                      ? t("following.disableAlerts", { name: profile.displayName }, `Desactivar avisos de ${profile.displayName}`)
                      : t("following.enableAlerts", { name: profile.displayName }, `Activar avisos de ${profile.displayName}`)}
                  </span>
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
                      ? t("following.unfollowAria", { name: profile.displayName }, `Dejar de seguir a ${profile.displayName}`)
                      : t("following.followAria", { name: profile.displayName }, `Seguir a ${profile.displayName}`)
                  }
                >
                  <span className={styles.profileFollowLabelDefault} aria-hidden="true">
                    {profile.isFollowing ? t("following.following", {}, "Siguiendo") : t("following.follow", {}, "Seguir")}
                  </span>
                  {profile.isFollowing ? (
                    <span className={styles.profileFollowLabelHover} aria-hidden="true">
                      {t("following.unfollow", {}, "Dejar de seguir")}
                    </span>
                  ) : null}
                  <span className={avatarIndicatorStyles.visuallyHidden}>
                    {profile.isFollowing
                      ? t("following.unfollowAria", { name: profile.displayName }, `Dejar de seguir a ${profile.displayName}`)
                      : t("following.followAria", { name: profile.displayName }, `Seguir a ${profile.displayName}`)}
                  </span>
                </button>
              </div>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
