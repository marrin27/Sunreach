import Avatar from "@/components/uiUtils/Avatar";
import ProfileActionGroup from "@/components/uiUtils/ProfileActionGroup/ProfileActionGroup";
import TagChip, { TagChipList } from "@/components/uiUtils/TagChip";
import ProfileHeaderBar from "../ProfileHeaderBar";
import { buildProfileHeaderData } from "./profileHeaderModel";
import styles from "./ProfileHeader.module.css";
import { useI18n } from "@/i18n/I18nContext";
import UserHandle from "@/components/uiUtils/UserHandle";
import YouBadge from "@/components/uiUtils/YouBadge";

/**
 * Renders the profile cover, identity summary, stats, actions, and reputation.
 *
 * The sticky top bar itself is delegated to `ProfileHeaderBar`, shared with
 * `ProfileUnavailableState` so both states render an identical bar.
 *
 * @param {Object} props - Header props.
 * @param {Object} props.profile - Current profile entity.
 * @param {boolean} props.showProfileBackButton - Whether to show the back button.
 * @param {boolean} props.isOwnProfile - Whether the profile belongs to the current user.
 * @param {boolean} props.isFollowing - Current follow state.
 * @param {boolean} props.notificationsEnabled - Current notification state.
 * @param {boolean} [props.canManageFollow=true] - Whether follow and notification
 * controls are available (disabled in real API mode, which has no endpoints).
 * @param {Array<Object>} props.profileMenuItems - Secondary menu items.
 * @param {boolean} props.hasProfileTags - Whether highlight tags exist.
 * @param {Array<string>} props.profileTags - Highlight tags.
 * @param {number} props.reputationValue - Reputation value on the 0..120 scale.
 * @param {string} props.reputationPercent - CSS progress value.
 * @param {number} props.reputationFrac - Normalized reputation fraction.
 * @param {Function} props.onBack - Back button callback.
 * @param {Function} props.onHeaderSearch - Header search callback.
 * @param {Function} props.onOpenCover - Cover media viewer callback.
 * @param {Function} props.onOpenAvatar - Avatar media viewer callback.
 * @param {Function} props.onOpenEditModal - Edit modal callback.
 * @param {Function} props.onToggleNotifications - Notification toggle callback.
 * @param {Function} props.onToggleFollow - Follow toggle callback.
 * @param {Function} props.onOpenReputationDialog - Reputation dialog callback.
 * @param {Function} props.buildCropImageStyle - Crop-to-CSS helper.
 * @returns {import("react").ReactElement} Profile header.
 */
/**
 * Exported frontend helper for ProfileHeader.
 * @returns {*} Module-specific result.
 */
export default function ProfileHeader({
  profile,
  showProfileBackButton,
  isOwnProfile,
  isFollowing,
  notificationsEnabled,
  canManageFollow = true,
  profileMenuItems,
  hasProfileTags,
  profileTags,
  reputationValue,
  reputationPercent,
  reputationFrac,
  onBack,
  onHeaderSearch,
  onOpenCover,
  onOpenAvatar,
  onOpenEditModal,
  onToggleNotifications,
  onToggleFollow,
  onOpenReputationDialog,
  buildCropImageStyle,
}) {
  const { t } = useI18n();
  const { profileDisplayName, coverAlt, bio, location, hasWebsite, websiteLabel, websiteHref, hasEmail, emailLabel, statsItems, joinedLabel } =
  buildProfileHeaderData(profile, t);

  return (
    <>
      <ProfileHeaderBar
        title={profile.displayName}
        handle={profile.handle}
        showBackButton={showProfileBackButton}
        onBack={onBack}
        onHeaderSearch={onHeaderSearch}
      />

      <header className={styles.profileHeader}>

      <div className={styles.coverWrapper}>
        <button
          type="button"
          className={styles.coverPreviewButton}
          onClick={onOpenCover}
          aria-label={t("aria.openBannerFullscreen", {}, "View banner in large")}
        >
          <img
            className={styles.coverImage}
            src={profile.coverImage}
            alt={coverAlt}
            style={buildCropImageStyle(profile.coverCrop)}
            loading="lazy"
          />
        </button>
      </div>

      <div className={styles.profileSummary}>
        <div className={styles.summaryHeader}>
          <div className={styles.avatarContainer}>
            {profile.avatarUrl ? (
              <button
                type="button"
                className={styles.avatarPreviewButton}
                onClick={onOpenAvatar}
                aria-label={t("aria.openAvatarProfile", { name: profile.displayName }, `View avatar of ${profile.displayName}`)}
              >
                <Avatar
                  avatarUrl={profile.avatarUrl}
                  displayName={profile.displayName}
                  handle={profile.handle}
                  className={styles.avatarImage}
                  imageStyle={buildCropImageStyle(profile.avatarCrop)}
                />
              </button>
            ) : (
              <Avatar
                avatarUrl={null}
                displayName={profile.displayName}
                handle={profile.handle}
                className={styles.avatarImage}
              />
            )}
          </div>
          <div className={styles.summaryActions}>
            {isOwnProfile ? (
              <button
                type="button"
                className={styles.editProfileButton}
                onClick={onOpenEditModal}
              >
                <i className="fa-solid fa-pen" aria-hidden="true"></i> {t("profile.editProfile", {}, "Edit profile")}
              </button>
            ) : canManageFollow ? (
              <ProfileActionGroup
                notificationsEnabled={notificationsEnabled}
                onToggleNotifications={onToggleNotifications}
                notificationsAriaLabel={t("profile.enableProfileNotifications", {}, "Enable profile Notifications")}
                menuItems={profileMenuItems}
                menuAriaLabel={t("profile.openProfileMenu", {}, "Open profile menu")}
                primaryLabel={isFollowing ? t("profile.following", {}, "Following") : t("profile.follow", {}, "Follow")}
                onPrimaryAction={onToggleFollow}
                primaryActive={isFollowing}
                primaryAriaLabel={
                  isFollowing
                    ? t("profile.unfollowAria", { name: profileDisplayName }, `Unfollow ${profileDisplayName}`)
                     : t("profile.followAria", { name: profileDisplayName }, `Follow ${profileDisplayName}`)
                }
              />
            ) : null}
          </div>
        </div>

        <div className={styles.summaryInfo}>
          <div className={styles.profileLocationRow}>
            <div className={styles.displayRow}>
              <h1 className={styles.profileName}>{profile.displayName}<YouBadge handle={profile.handle} /></h1>
              {profile.isVerified ? (
                <i
                  className={`fa-solid fa-circle-check ${styles.verifiedIcon}`.trim()}
                  aria-label={t("aria.verifiedAccount", {}, " Verified Account")}
                ></i>
              ) : null}
            </div>
            <UserHandle handle={profile.handle} className={styles.profileHandle} />
          </div>
          <div className={styles.profilePronouns}>
            <p className={styles.profileBio}>{bio}</p>
            <ul className={styles.metaList}>
              <li className={styles.metaItem}>
                <i className={`fa-solid fa-location-dot ${styles.metaIcon}`.trim()} aria-hidden="true"></i>
                <span>{location}</span>
              </li>
              <li className={styles.metaItem}>
                <i className={`fa-solid fa-link ${styles.metaIcon}`.trim()} aria-hidden="true"></i>
                {hasWebsite ? (
                  <a className={`${styles.metaLink} ${styles.actionLink}`.trim()} href={websiteHref} target="_blank" rel="noreferrer">
                    {websiteLabel}
                  </a>
                ) : (
                  <span>{websiteLabel}</span>
                )}
              </li>
              <li className={styles.metaItem}>
                <i className={`fa-regular fa-envelope ${styles.metaIcon}`.trim()} aria-hidden="true"></i>
                {hasEmail ? (
                  <a className={`${styles.metaLink} ${styles.actionLink}`.trim()} href={`mailto:${emailLabel}`}>
                    {emailLabel}
                  </a>
                ) : (
                  <span>{emailLabel}</span>
                )}
              </li>
              <li className={styles.metaItem}>
                <i className={`fa-regular fa-calendar ${styles.metaIcon}`.trim()} aria-hidden="true"></i>
                <span>{joinedLabel}</span>
              </li>
            </ul>
          </div>
          <div className={styles.statRow}>
            {statsItems.map((item) => (
              <button key={item.id} type="button" className={styles.statButton}>
                {item.value ? <strong>{item.value}</strong> : null}
                <span>
                  {item.emphasizedValue ? (
                    <>
                      {item.labelPrefix}
                      <strong>{item.emphasizedValue}</strong>
                      {item.labelSuffix}
                    </>
                  ) : (
                    item.label
                  )}
                </span>
              </button>
            ))}
          </div>

          <div className={styles.reputationBlock}>
            <button
              type="button"
              className={styles.reputationButton}
              onClick={onOpenReputationDialog}
              aria-haspopup="dialog"
            >
              <span className={styles.reputationLabel}>{t("profile.reputation", {}, "Reputation")}</span>
              <div className={styles.reputationRow}>
                <div
                  className={styles.reputationBarShell}
                  style={{
                    "--reputation-progress": reputationPercent,
                    "--reputation-frac": reputationFrac,
                  }}
                >
                  <input
                    type="range"
                    min="0"
                    max="120"
                    value={reputationValue}
                    readOnly
                    aria-label={t("profile.reputationLevel", {}, "Reputation level")}
                    aria-readonly="true"
                    className={styles.reputationBar}
                  />
                </div>
                <span className={styles.reputationValue}>{reputationValue}</span>
              </div>
            </button>
          </div>

          {hasProfileTags ? (
            <div className={styles.tagsBlock}>
              <span className={styles.tagsLabel}>{t("profile.highlights", {}, "Highlights")}</span>
              <TagChipList>
                {profileTags.map((tag) => (
                  <TagChipList.Item key={`${profile.id}-${tag}`}>
                    <TagChip label={tag} variant="static" />
                  </TagChipList.Item>
                ))}
              </TagChipList>
            </div>
          ) : null}
        </div>
      </div>
      </header>
    </>
  );
}
