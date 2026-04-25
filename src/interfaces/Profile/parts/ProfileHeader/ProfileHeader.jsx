import ProfileActionGroup from "../../../../components/uiUtils/ProfileActionGroup/ProfileActionGroup";
import IconButton from "../../../../components/uiUtils/IconButton";
import TagChip from "../../../../components/uiUtils/TagChip";
import shared from "../../../../shared/styles/PageScaffold.module.css";
import tagChipStyles from "../../../../shared/styles/TagList.module.css";
import { buildProfileHeaderData } from "./ProfileHeader.logic";
import styles from "./ProfileHeader.module.css";
import { useI18n } from "../../../../shared/contexts/I18nContext";

export default function ProfileHeader({
  profile,
  showProfileBackButton,
  isOwnProfile,
  isFollowing,
  notificationsEnabled,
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
  const { profileDisplayName, coverAlt, avatarAlt, websiteHref, statsItems, joinedLabel } =
    buildProfileHeaderData(profile, t);

  return (
    <>
      <div className={styles.profileHeaderBar}>
        {showProfileBackButton ? (
          <IconButton
            className={styles.backButton}
            icon="fa-solid fa-arrow-left"
            label={t("profile.back", {}, "Volver a la vista anterior")}
            onClick={onBack}
          />
        ) : null}
        <div className={styles.headerMeta}>
          <span className={styles.headerTitle}>{profile.displayName}</span>
          <span className={styles.headerHandle}>{profile.handle}</span>
        </div>

        <IconButton
          className={styles.headerSearchButton}
          icon="fa-solid fa-magnifying-glass"
          label={t("profile.searchInProfile", {}, "Buscar en el perfil")}
          onClick={onHeaderSearch}
        />
      </div>

      <header className={styles.profileHeader}>

      <div className={styles.coverWrapper}>
        <button
          type="button"
          className={styles.coverPreviewButton}
          onClick={onOpenCover}
          aria-label={t("aria.openBannerFullscreen", {}, "Ver banner en grande")}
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
                aria-label={t("aria.openAvatarProfile", { name: profile.displayName }, `Ver avatar de ${profile.displayName}`)}
              >
                <img
                  className={styles.avatarImage}
                  src={profile.avatarUrl}
                  alt={avatarAlt}
                  style={buildCropImageStyle(profile.avatarCrop)}
                  loading="lazy"
                />
              </button>
            ) : (
              <div
                className={styles.avatarInitials}
                style={{ "--profile-accent": profile.avatarColor ?? undefined }}
                aria-hidden="true"
              >
                {profile.initials}
              </div>
            )}
          </div>
          <div className={styles.summaryActions}>
            {isOwnProfile ? (
              <button
                type="button"
                className={styles.editProfileButton}
                onClick={onOpenEditModal}
              >
                <i className="fa-solid fa-pen" aria-hidden="true"></i> {t("profile.editProfile", {}, "Editar perfil")}
              </button>
            ) : (
              <ProfileActionGroup
                notificationsEnabled={notificationsEnabled}
                onToggleNotifications={onToggleNotifications}
                notificationsAriaLabel={t("profile.enableProfileNotifications", {}, "Activar notificaciones del perfil")}
                menuItems={profileMenuItems}
                menuAriaLabel={t("profile.openProfileMenu", {}, "Abrir menú del perfil")}
                primaryLabel={isFollowing ? t("profile.following", {}, "Siguiendo") : t("profile.follow", {}, "Seguir")}
                onPrimaryAction={onToggleFollow}
                primaryActive={isFollowing}
                primaryAriaLabel={
                  isFollowing
                    ? t("profile.unfollowAria", { name: profileDisplayName }, `Dejar de seguir a ${profileDisplayName}`)
                    : t("profile.followAria", { name: profileDisplayName }, `Seguir a ${profileDisplayName}`)
                }
              />
            )}
          </div>
        </div>

        <div className={styles.summaryInfo}>
          <div className={styles.profileLocationRow}>
            <div className={styles.displayRow}>
              <h1 className={styles.profileName}>{profile.displayName}</h1>
              {profile.isVerified ? (
                <i
                  className={`fa-solid fa-circle-check ${styles.verifiedIcon}`.trim()}
                  aria-label={t("aria.verifiedAccount", {}, "Cuenta verificada")}
                ></i>
              ) : null}
            </div>
            <span className={styles.profileHandle}>{profile.handle}</span>
          </div>
          <div className={styles.profilePronouns}>
            <p className={styles.profileBio}>{profile.bio}</p>
            <ul className={styles.metaList}>
              <li className={styles.metaItem}>
                <i className={`fa-solid fa-location-dot ${shared.metaIcon}`.trim()} aria-hidden="true"></i>
                <span>{profile.location}</span>
              </li>
              {profile.website ? (
                <li className={styles.metaItem}>
                  <i className={`fa-solid fa-link ${shared.metaIcon}`.trim()} aria-hidden="true"></i>
                  <a
                    className={`${styles.metaLink} ${shared.actionLink}`.trim()}
                    href={websiteHref}
                    target="_blank"
                    rel="noreferrer"
                  >
                    {profile.website}
                  </a>
                </li>
              ) : null}
              {profile.email ? (
                <li className={styles.metaItem}>
                  <i className={`fa-regular fa-envelope ${shared.metaIcon}`.trim()} aria-hidden="true"></i>
                  <a className={`${styles.metaLink} ${shared.actionLink}`.trim()} href={`mailto:${profile.email}`}>
                    {profile.email}
                  </a>
                </li>
              ) : null}
              <li className={styles.metaItem}>
                <i className={`fa-regular fa-calendar ${shared.metaIcon}`.trim()} aria-hidden="true"></i>
                <span>{joinedLabel || profile.joined}</span>
              </li>
            </ul>
          </div>
          <div className={styles.statRow}>
            {statsItems.slice(0, 3).map((item) => (
              <button key={item.id} type="button" className={styles.statButton}>
                <strong>{item.value}</strong>
                <span>{item.label}</span>
              </button>
            ))}
            <button key={statsItems[3].id} type="button" className={styles.statButton}>
              <strong>{statsItems[3].value}</strong>
              <span>{statsItems[3].label}</span>
            </button>
          </div>

          <div className={styles.reputationBlock}>
            <button
              type="button"
              className={styles.reputationButton}
              onClick={onOpenReputationDialog}
              aria-haspopup="dialog"
            >
              <span className={styles.reputationLabel}>{t("profile.reputation", {}, "Reputación")}</span>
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
                    aria-label={t("profile.reputationLevel", {}, "Nivel de reputación")}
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
              <span className={styles.tagsLabel}>{t("profile.highlights", {}, "Coberturas destacadas")}</span>
              <ul className={tagChipStyles.chipList}>
                {profileTags.map((tag) => (
                  <li key={`${profile.id}-${tag}`} className={tagChipStyles.chipListItem}>
                    <TagChip label={tag} variant="static" />
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
        </div>
      </div>
      </header>
    </>
  );
}
