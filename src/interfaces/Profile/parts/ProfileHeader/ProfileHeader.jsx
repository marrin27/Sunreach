import ProfileActionGroup from "../../../../components/ProfileActionGroup";
import TagChip from "../../../../components/uiUtils/TagChip";
import IconButton from "../../../../components/uiUtils/IconButton";
import shared from "../../../../shared/styles/PageScaffold.module.css";
import tagChipStyles from "../../../../shared/styles/TagList.module.css";
import { buildProfileHeaderData } from "./ProfileHeader.logic";
import styles from "./ProfileHeader.module.css";

export default function ProfileHeader({
  profile,
  isProfileNavActive,
  isFollowing,
  notificationsEnabled,
  profileMenuItems,
  hasProfileTags,
  profileTags,
  reputationValue,
  reputationPercent,
  reputationFrac,
  showProfileBackButton,
  onBackClick,
  onSearchClick,
  onOpenCover,
  onOpenAvatar,
  onOpenEditModal,
  onToggleNotifications,
  onToggleFollow,
  onOpenReputationDialog,
  buildCropImageStyle,
}) {
  const { profileDisplayName, coverAlt, avatarAlt, websiteHref, statsItems } =
    buildProfileHeaderData(profile);

  return (
    <>
      <header className={styles.profileHeaderBar}>
        {showProfileBackButton ? (
          <IconButton
            className={styles.backButton}
            icon="fa-solid fa-arrow-left"
            label="Volver a la vista anterior"
            onClick={onBackClick}
          />
        ) : null}
        <div className={styles.headerMeta}>
          <span className={styles.headerTitle}>{profile.displayName}</span>
          <span className={styles.headerHandle}>{profile.handle}</span>
        </div>

        <IconButton
          className={styles.headerSearchButton}
          icon="fa-solid fa-magnifying-glass"
          label="Buscar en el perfil"
          onClick={onSearchClick}
        />
      </header>

      <header className={styles.profileHero}>
      <div className={styles.coverWrapper}>
        <button
          type="button"
          className={styles.coverPreviewButton}
          onClick={onOpenCover}
          aria-label="Ver banner en grande"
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
                aria-label={`Ver avatar de ${profile.displayName}`}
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
            {isProfileNavActive ? (
              <button
                type="button"
                className={styles.editProfileButton}
                onClick={onOpenEditModal}
              >
                <i className="fa-solid fa-pen" aria-hidden="true"></i> Editar perfil
              </button>
            ) : (
              <ProfileActionGroup
                notificationsEnabled={notificationsEnabled}
                onToggleNotifications={onToggleNotifications}
                notificationsAriaLabel="Activar notificaciones del perfil"
                menuItems={profileMenuItems}
                menuAriaLabel="Abrir menú del perfil"
                primaryLabel={isFollowing ? "Siguiendo" : "Seguir"}
                onPrimaryAction={onToggleFollow}
                primaryActive={isFollowing}
                primaryAriaLabel={
                  isFollowing
                    ? `Dejar de seguir a ${profileDisplayName}`
                    : `Seguir a ${profileDisplayName}`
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
                  aria-label="Cuenta verificada"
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
                <span>{profile.joined}</span>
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
            <button type="button" className={styles.statButton}>
              <span>
                {" "}
                En <strong>{statsItems[3].value}</strong> {statsItems[3].label}
              </span>
            </button>
          </div>

          <div className={styles.reputationSection}>
            <button
              type="button"
              className={styles.reputationButton}
              onClick={onOpenReputationDialog}
              aria-haspopup="dialog"
            >
              <span className={styles.reputationLabel}>Reputación</span>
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
                    aria-label="Nivel de reputación"
                    aria-readonly="true"
                    className={styles.reputationBar}
                  />
                </div>
                <span className={styles.reputationValue}>{reputationValue}</span>
              </div>
            </button>
          </div>

          {hasProfileTags ? (
            <div className={styles.tagSection}>
              <span className={styles.tagSectionLabel}>Coberturas destacadas</span>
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
