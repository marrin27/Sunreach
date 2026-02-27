import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import layoutStyles from "../../shared/styles/AppLayout.module.css";
import threeColumnStyles from "../../shared/styles/ThreeColumnLayout.module.css";
import styles from "./Profile.module.css";
import shared from "../../shared/styles/PageScaffold.module.css";
import { NavigationSidebar } from "../../components/menus/NavigationSidebar";
import { FeedMediaViewer } from "../../components/feeds";
import AsideSearch from "../../components/aside/AsideSearch";
import TagChip from "../../components/uiUtils/TagChip";
import IconButton from "../../components/uiUtils/IconButton";
import ProfileActionGroup from "../../components/ProfileActionGroup";
import tagChipStyles from "../../shared/styles/TagList.module.css";
import ConfirmationDialog from "../../components/uiUtils/ConfirmationDialog";
import { formatNumber } from "../../shared/utils/date";
import { useFeedback } from "../../shared/contexts/FeedbackContext";
import { PostProfileProvider } from "../../shared/contexts/PostProfileContext";
import { OpinionProfileProvider } from "../../shared/contexts/OpinionProfileContext";
import { SidebarActionsProvider } from "../../shared/contexts/SidebarActionsContext";
import useParallelAsideScroll from "../../shared/utils/useParallelAsideScroll";
import {
  CURRENT_PROFILE_HANDLE,
  getProfileByHandle,
  normalizeProfileHandle,
} from "../../shared/data/profiles";
import { useFollowState } from "../../shared/hooks/useFollowState";
import { useScrollRestore } from "../../shared/hooks/useScrollRestore";
import useRememberState from "../../shared/hooks/useRememberState";
import usePersistOnUnmount from "../../shared/hooks/usePersistOnUnmount";
import useModalState from "../../shared/hooks/useModalState";
import { buildSecondaryMenuItems } from "../../components/feeds/secondaryMenuOptions";
import useProfileController from "./Profile.logic";
import {
  ProfileAsideRail,
  ProfileHeader,
  ProfileEditorModal,
  ProfileTimeline,
} from "./parts";

export default function ProfilePage({
  showProfileBackButton = false,
  profileHandle,
  fallbackProfile,
  initialScrollTop = 0,
  initialActiveTab = "posts",
  onRememberState,
}) {
  // Referencia al contenedor principal desplazable para poder restaurar la
  // posición cuando se regresa desde otra vista.
  const scrollContainerRef = useRef(null);
  const asideRef = useRef(null);
  const [activeTab, setActiveTab] = useState(initialActiveTab);
  const {
    preset: profileMediaViewer,
    openModal: openProfileMediaViewerModal,
    closeModal: closeProfileMediaViewerModal,
  } = useModalState();

  useParallelAsideScroll({ asideRef, scrollContainerRef });

  // Normalizamos el identificador para garantizar que todas las rutas internas
  // utilizan el mismo formato de manejos (con @ y en minúsculas).
  const normalizedHandle = useMemo(
    () => normalizeProfileHandle(profileHandle, fallbackProfile?.handle ?? CURRENT_PROFILE_HANDLE),
    [profileHandle, fallbackProfile]
  );

  const buildCropImageStyle = useCallback((crop) => {
    if (!crop?.rect) {
      return undefined;
    }

    const centerX = (crop.rect.x + crop.rect.width / 2) * 100;
    const centerY = (crop.rect.y + crop.rect.height / 2) * 100;
    const style = {
      transformOrigin: `${centerX}% ${centerY}%`,
    };

    if (crop.zoom && crop.zoom !== 1) {
      style.transform = `scale(${crop.zoom})`;
    }

    return style;
  }, []);


  const prevHandleRef = useRef(normalizedHandle);

  useEffect(() => {
    // Solo rehidratamos el tab cuando CAMBIA el perfil.
    if (prevHandleRef.current !== normalizedHandle) {
      setActiveTab(initialActiveTab ?? "posts");
      prevHandleRef.current = normalizedHandle;
    }
  }, [normalizedHandle, initialActiveTab]);

  // Scroll persistence and restoration (shared hook)
  const {
    didRememberRef,
    rememberState,
  } = useScrollRestore({
    scrollContainerRef,
    initialScrollTop,
    isDetailOpen: false,
    restoreKey: normalizedHandle,
  });

  // Resolvemos el perfil a partir del registro compartido combinando los datos
  // enriquecidos con la información mínima de respaldo recibida de la vista origen.
  const profile = useMemo(
    () => getProfileByHandle(normalizedHandle, fallbackProfile),
    [normalizedHandle, fallbackProfile]
  );

  const { showFeedback } = useFeedback();

  // Valores derivados que se reutilizan en etiquetas accesibles y para
  // restaurar preferencias originales del perfil cuando cambia la vista.
  const profileDisplayName = profile?.displayName ?? "este perfil";
  const profileInitialFollowing = profile?.isFollowing ?? false;
  const profileNotificationsEnabled = profile?.notificationsEnabled ?? false;
  const handleOpenProfileMediaViewer = useCallback((type) => {
    if (!profile) {
      return;
    }

    const isAvatar = type === "avatar";
    const mediaUrl = isAvatar ? profile.avatarUrl : profile.coverImage;
    if (!mediaUrl) {
      return;
    }

    openProfileMediaViewerModal({
      type,
      mediaUrl,
      alt: isAvatar
        ? `Avatar de ${profile.displayName}`
        : profile.coverAlt ?? "Imagen de cabecera del perfil",
    });
  }, [openProfileMediaViewerModal, profile]);

  const handleCloseProfileMediaViewer = useCallback(() => {
    closeProfileMediaViewerModal();
  }, [closeProfileMediaViewerModal]);
  const profileViewerPost = useMemo(() => {
    if (!profileMediaViewer || !profile) {
      return null;
    }

    return {
      id: profile.id ?? "profile-media",
      displayName: profile.displayName ?? "",
      handle: profile.handle ?? "",
      initials: profile.initials ?? "",
      avatarUrl: profile.avatarUrl ?? null,
      avatarColor: profile.avatarColor ?? null,
      text: "",
      postedAt: profile.joined ?? "",
      media: null,
      attachments: {
        media: [],
        links: [],
      },
      comments: [],
      stats: {
        replies: 0,
        retweets: 0,
        likes: 0,
        dislikes: 0,
        views: 0,
      },
    };
  }, [profile, profileMediaViewer]);
  const profileViewerMediaItems = useMemo(() => {
    if (!profileMediaViewer) {
      return [];
    }

    return [
      {
        id: `profile-media-${profileMediaViewer.type}`,
        type: "image",
        url: profileMediaViewer.mediaUrl,
        alt: profileMediaViewer.alt,
        objectFit: "cover",
        mediaRole: profileMediaViewer.type === "avatar" ? "avatar" : "cover",
      },
    ];
  }, [profileMediaViewer]);
  const reputationValue = Math.min(
    120,
    Math.max(0, Number(profile?.reputation ?? 0))
  );
  // Reputación normalizada respecto al máximo (120).
  // Necesitamos:
  // - un porcentaje (0..100%) para recortar visualmente el tramo pintado.
  // - una fracción (0..1) para que Firefox pueda mantener el degradado “calibrado” a 0..120
  //   aunque el ::-moz-range-progress solo mida hasta el thumb (evita que el degradado se comprima).
  const reputationFrac = Math.min(1, Math.max(0, reputationValue / 120));
  // Evita divisiones por 0 en CSS (Firefox) cuando el valor es 0.
  const reputationPercent = `${Math.round(reputationFrac * 100)}%`;

  // Seguimiento y notificaciones: migrado a hook reutilizable
  const {
    isFollowing,
    notificationsEnabled,
    isUnfollowConfirmOpen,
    handleToggleFollow,
    handleCancelUnfollow,
    handleConfirmUnfollow,
    handleToggleNotifications,
  } = useFollowState(profileInitialFollowing, profileNotificationsEnabled);

  const profileMenuItems = useMemo(
    () =>
      buildSecondaryMenuItems({
        contentLabel: "perfil",
        authorLabel: profileDisplayName,
        onClose: () => {},
      }).map((item) => ({
        ...item,
        onClick: () => showFeedback({ message: `${item.label}.` }),
      })),
    [profileDisplayName, showFeedback]
  );

  const [isReputationDialogOpen, setIsReputationDialogOpen] = useState(false);
  const handleOpenReputationDialog = useCallback((event) => {
    event?.stopPropagation();
    setIsReputationDialogOpen(true);
  }, []);

  const handleCloseReputationDialog = useCallback(() => {
    setIsReputationDialogOpen(false);
  }, []);

  // Control del modal de edición.
  const {
    isOpen: isEditModalOpen,
    openModal: openEditModal,
    closeModal: closeEditModal,
  } = useModalState();

  const handleOpenEditModal = useCallback(() => {
    openEditModal();
  }, [openEditModal]);

  const handleCloseEditModal = useCallback(() => {
    closeEditModal();
  }, [closeEditModal]);

  const handleSaveProfileChanges = useCallback((updatedProfile) => {
    Object.assign(profile, updatedProfile);
  }, [profile]);

  // Guarda la posición actual para que la app pueda restaurarla al volver desde
  // otra sección o desde un perfil distinto.
  const { remember: rememberProfileState } = useRememberState({
    rememberState,
    didRememberRef,
    onRememberState,
    getBasePayload: () => ({
      activeTab,
    }),
  });

  // Al desmontar la vista notificamos a la aplicación el último estado visible.
  usePersistOnUnmount({
    didRememberRef,
    persist: rememberProfileState,
  });

  const {
    onLogout,
    onCloseProfile,
    isProfileNavActive,
    handleProfileOpen,
    handleNavigate,
    handleAddNews,
    handleAsideSearchSubmit,
    handleHeaderSearch,
  } = useProfileController({
    normalizedHandle,
    profile,
    fallbackProfile,
    rememberProfileState,
    didRememberRef,
  });

  // Botón de regreso que devuelve a la sección origen restaurando la posición.
  const handleBackClick = useCallback(() => {
    rememberProfileState();
    didRememberRef.current = true;
    onCloseProfile?.();
  }, [rememberProfileState, didRememberRef, onCloseProfile]);

  const handleTimelineTabChange = useCallback((tabId) => {
    setActiveTab(tabId);
  }, []);

  // Etiquetas temáticas asociadas al perfil. Se utilizan para conectar Siguiendo
  // con la ficha detallada sin perder consistencia narrativa.
  const profileTags = Array.isArray(profile?.tags) ? profile.tags : [];
  const hasProfileTags = profileTags.length > 0;

  if (!profile) {
    return (
      <SidebarActionsProvider
        value={{
          onNavigate: handleNavigate,
          onAddNews: handleAddNews,
          onLogout,
        }}
      >
        <div className={`${layoutStyles.page} ${shared.page}`.trim()}>
          <div className={`${layoutStyles.layout} ${shared.layout}`.trim()}>
            <NavigationSidebar
              className={layoutStyles.sidebarRail}
            />
          <div
            ref={scrollContainerRef}
            className={`${layoutStyles.contentRegion} ${threeColumnStyles.threeColumnLayout} ${styles.contentArea}`.trim()}
          >
            <div className={threeColumnStyles.threeColumnMain}>
              <section className={styles.profileFeed} aria-label="Perfil no disponible">
                <div className={shared.scrollArea}>
                  <div className={styles.emptyMessage}>
                    No se pudo localizar el perfil solicitado.
                  </div>
                </div>
              </section>
            </div>
          </div>
          </div>
        </div>
      </SidebarActionsProvider>
    );
  }
  
  return (
    <SidebarActionsProvider
      value={{
        onNavigate: handleNavigate,
        onAddNews: handleAddNews,
        onLogout,
      }}
    >
      <PostProfileProvider onOpenProfile={handleProfileOpen}>
        <OpinionProfileProvider onOpenProfile={handleProfileOpen}>
          <div className={`${layoutStyles.page} ${shared.page}`.trim()}>
      <div className={`${layoutStyles.layout} ${shared.layout}`.trim()}>
        <NavigationSidebar
          className={layoutStyles.sidebarRail}
        />

        <div
          ref={scrollContainerRef}
          className={`${layoutStyles.contentRegion} ${threeColumnStyles.threeColumnLayout} ${styles.contentArea}`.trim()}
        >
          <div className={threeColumnStyles.threeColumnMain}>
            {/*
             * El feed del perfil reutiliza la bandeja central sin bordes redondeados
             * y deja que el layout principal gestione el desplazamiento para evitar
             * barras anidadas.
             */}
            <section className={styles.profileFeed} aria-label={`Perfil de ${profile.displayName}`}>
              <div className={shared.scrollArea}>
                  <ProfileHeader>
                  <header className={styles.profileHeaderBar}>
                    {showProfileBackButton && (
                      <IconButton
                        className={styles.backButton}
                        icon="fa-solid fa-arrow-left"
                        label="Volver a la vista anterior"
                        onClick={handleBackClick}
                      />
                    )}
                    <div className={styles.headerMeta}>
                      <span className={styles.headerTitle}>{profile.displayName}</span>
                      <span className={styles.headerHandle}>{profile.handle}</span>
                    </div>

                    <IconButton
                      className={styles.headerSearchButton}
                      icon="fa-solid fa-magnifying-glass"
                      label="Buscar en el perfil"
                      onClick={handleHeaderSearch}
                    />
                  </header>

                  <header className={styles.profileHero}>
                    <div className={styles.coverWrapper}>
                      <button
                        type="button"
                        className={styles.coverPreviewButton}
                        onClick={() => handleOpenProfileMediaViewer("cover")}
                        aria-label="Ver banner en grande"
                      >
                        <img
                          className={styles.coverImage}
                          src={profile.coverImage}
                          alt={profile.coverAlt ?? "Imagen de cabecera del perfil"}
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
                              onClick={() => handleOpenProfileMediaViewer("avatar")}
                              aria-label={`Ver avatar de ${profile.displayName}`}
                            >
                              <img
                                className={styles.avatarImage}
                                src={profile.avatarUrl}
                                alt={`Avatar de ${profile.displayName}`}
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
                              onClick={handleOpenEditModal}
                            >
                              <i className="fa-solid fa-pen" aria-hidden="true"></i> Editar perfil
                            </button>
                          ) : (
                            <>
                              <ProfileActionGroup
                                notificationsEnabled={notificationsEnabled}
                                onToggleNotifications={handleToggleNotifications}
                                notificationsAriaLabel="Activar notificaciones del perfil"
                                menuItems={profileMenuItems}
                                menuAriaLabel="Abrir menú del perfil"
                                primaryLabel={isFollowing ? "Siguiendo" : "Seguir"}
                                onPrimaryAction={handleToggleFollow}
                                primaryActive={isFollowing}
                                primaryAriaLabel={
                                  isFollowing
                                    ? `Dejar de seguir a ${profileDisplayName}`
                                    : `Seguir a ${profileDisplayName}`
                                }
                              />
                            </>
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
                                  href={`https://${profile.website.replace(/^https?:\/\//i, "")}`}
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
                          <button type="button" className={styles.statButton}>
                            <strong>{formatNumber(profile.stats?.posts ?? 0)}</strong>
                            <span>Publicaciones</span>
                          </button>
                          <button type="button" className={styles.statButton}>
                            <strong>{formatNumber(profile.stats?.following ?? 0)}</strong>
                            <span>Siguiendo</span>
                          </button>
                          <button type="button" className={styles.statButton}>
                            <strong>{formatNumber(profile.stats?.followers ?? 0)}</strong>
                            <span>{profile.stats?.followers === 1 ? "Seguidor" : "Seguidores"}</span>
                          </button>
                          <button type="button" className={styles.statButton}>
                             <span> En <strong>{formatNumber(profile.stats?.forumMemberships ?? 0)}</strong> Foros</span>
                          </button>

                             
                        </div>

                        <div className={styles.reputationSection}>
                          <button
                            type="button"
                            className={styles.reputationButton}
                            onClick={handleOpenReputationDialog}
                            aria-haspopup="dialog"
                          >
                            <span className={styles.reputationLabel}>Reputación</span>
                            <div className={styles.reputationRow}>
                              <div
                                className={styles.reputationBarShell}
                                style={{ "--reputation-progress": reputationPercent ,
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
                                <li
                                  key={`${profile.id}-${tag}`}
                                  className={tagChipStyles.chipListItem}
                                >
                                  {/*
                                   * Reutilizamos TagChip en modo estático para que las coberturas
                                   * compartan el mismo estilo base que el editor de Home sin
                                   * permitir interacciones.
                                   */}
                                  <TagChip label={tag} variant="static" />
                                </li>
                              ))}
                            </ul>
                          </div>
                        ) : null}
                      </div>
                    </div>
                  </header>
                </ProfileHeader>
                <ProfileTimeline
                  activeTab={activeTab}
                  onTabChange={handleTimelineTabChange}
                  onRememberState={rememberProfileState}
                  profile={profile}
                />
                </div>
            </section>
          </div>

          <ProfileAsideRail>
          <aside
            ref={asideRef}
            className={`${threeColumnStyles.threeColumnAside} ${styles.profileAside}`.trim()}
            aria-label="Contexto del perfil"
          >
            <div
              className={threeColumnStyles.threeColumnAsideInner}
              data-aside-inner
            >
              <AsideSearch
                className={styles.asideSearch}
                onSubmit={handleAsideSearchSubmit}
              />
              {/* Panel lateral que lista los reconocimientos destacados del perfil. */}
              {profile.highlights?.length ? (
                <section className={styles.recommendationCard}>
                  <h2 className={styles.cardTitle}>Reconocimientos</h2>
                  <ul className={styles.highlightList}>
                    {profile.highlights.map((item, index) => (
                      <li
                        key={`${profile.id}-highlight-${index}`}
                        className={styles.highlightListItem}
                      >
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </section>
              ) : (
                <section className={styles.recommendationCard}>
                  <h2 className={styles.cardTitle}>Reconocimientos</h2>
                  <p className={styles.emptyAsideMessage}>
                    Este perfil aún no ha compartido logros destacados.
                  </p>
                </section>
              )}

              {profile.recommendedProfiles?.length ? (
                <section className={styles.recommendationCard}>
                  <h2 className={styles.cardTitle}>Perfiles relacionados</h2>
                  <ul className={styles.recommendedList}>
                    {profile.recommendedProfiles.map((recommended) => (
                      <li key={recommended.id} className={styles.recommendedItem}>
                        <button
                          type="button"
                          className={styles.recommendedAvatarButton}
                          onClick={() => {
                            const resolvedProfile = getProfileByHandle(
                              recommended.handle,
                              recommended
                            );
                            handleProfileOpen(resolvedProfile ?? recommended);
                          }}
                          aria-label={`Abrir perfil de ${recommended.displayName}`}
                        >
                          <span className={styles.recommendedAvatar} aria-hidden="true">
                            {recommended.initials}
                          </span>
                        </button>
                        <div className={styles.recommendedMeta}>
                          <span className={styles.recommendedName}>{recommended.displayName}</span>
                          <span className={styles.recommendedHandle}>{recommended.handle}</span>
                          {recommended.description ? (
                            <p className={styles.recommendedDescription}>{recommended.description}</p>
                          ) : null}
                        </div>
                        <button type="button" className={styles.recommendedAction}>
                          Seguir
                        </button>
                      </li>
                    ))}
                  </ul>
                </section>
              ) : (
                <section className={styles.recommendationCard}>
                  <h2 className={styles.cardTitle}>Perfiles relacionados</h2>
                  <p className={styles.emptyAsideMessage}>
                    Todavía no hay sugerencias relacionadas con esta cuenta.
                  </p>
                </section>
              )}
            </div>
          </aside>
          </ProfileAsideRail>
          <ProfileEditorModal
            isOpen={isEditModalOpen}
            onRequestClose={handleCloseEditModal}
            profile={profile}
            profileStyles={styles}
            onSave={handleSaveProfileChanges}
          />
        </div>
      </div>
      {profileMediaViewer && profileViewerPost ? (
        <FeedMediaViewer
          item={profileViewerPost}
          mediaItems={profileViewerMediaItems}
          activeIndex={0}
          showComments={false}
          allowNavigation={false}
          allowCommentsToggle={false}
          onClose={handleCloseProfileMediaViewer}
        />
      ) : null}
      <ConfirmationDialog
        isOpen={isUnfollowConfirmOpen}
        title={`Dejar de seguir a ${profileDisplayName}`}
        description="Esta acción detendrá los avisos y la actividad destacada de este perfil en tu inicio. Podrás volver a seguirlo en cualquier momento desde aquí."
        confirmLabel="Dejar de seguir"
        cancelLabel="Cancelar"
        onCancel={handleCancelUnfollow}
        onConfirm={handleConfirmUnfollow}
      />
      <ConfirmationDialog
        isOpen={isReputationDialogOpen}
        title="Reputación del usuario"
        description="La reputación va de 0 a 120. Un valor bajo indica noticias falsas o de mala calidad, mientras que un valor alto indica noticias fiables y de buena calidad."
        closeLabel="Cerrar"
        onClose={handleCloseReputationDialog}
      />
          </div>
        </OpinionProfileProvider>
      </PostProfileProvider>
    </SidebarActionsProvider>
  );
}
