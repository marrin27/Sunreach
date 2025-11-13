import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import layoutStyles from "../../shared/styles/AppLayout.module.css";
import ThreeColumnLayout from "../../shared/styles/ThreeColumnLayout.jsx";
import avatarIndicatorStyles from "../../shared/styles/AvatarPresenceIndicator.module.css";
import styles from "./Siguiendo.module.css";
import { NavigationSidebar } from "../../components/NavigationSidebar";
import AsideSearch from "../../components/AsideSearch";
import {
  FOLLOWING_PROFILES,
  FOLLOWING_TRENDS,
  FOLLOWING_SUGGESTIONS,
} from "./Siguiendo.data";

export default function SiguiendoPage({
  activeSection,
  onNavigateSection,
  onLogout,
  onRequestAddNews,
  onOpenProfile,
  onRememberState,
  isProfileNavActive = false,
  initialScrollTop = 0,
  onSubmitGlobalSearch,
}) {
  // Contenedor desplazable principal: registra la posición y fija el aside.
  const scrollContainerRef = useRef(null);
  const latestScrollTopRef = useRef(initialScrollTop ?? 0);
  // Temporizadores dedicados a los efectos visuales de los controles de cada
  // perfil. Se limpian manualmente para evitar fugas al desmontar la vista.
  const effectTimeoutsRef = useRef(new Map());

  useLayoutEffect(() => {
    const node = scrollContainerRef.current;
    if (!node) {
      return undefined;
    }

    const targetScrollTop = initialScrollTop ?? 0;
    const currentScrollTop = node.scrollTop ?? 0;

    if (Math.abs(currentScrollTop - targetScrollTop) <= 1) {
      latestScrollTopRef.current = currentScrollTop;
      return undefined;
    }

    const previousBehavior = node.style.scrollBehavior;
    node.style.scrollBehavior = "auto";
    node.scrollTop = targetScrollTop;
    node.style.scrollBehavior = previousBehavior;
    latestScrollTopRef.current = node.scrollTop ?? targetScrollTop;

    return undefined;
  }, [initialScrollTop]);

  useEffect(() => {
    const node = scrollContainerRef.current;
    if (!node) {
      return undefined;
    }

    const handleScroll = () => {
      latestScrollTopRef.current = node.scrollTop ?? 0;
    };

    node.addEventListener("scroll", handleScroll, { passive: true });
    latestScrollTopRef.current = node.scrollTop ?? initialScrollTop ?? 0;

    return () => {
      node.removeEventListener("scroll", handleScroll);
    };
  }, [initialScrollTop]);

  const rememberFollowingState = useCallback(
    (overrides = {}) => {
      const node = scrollContainerRef.current;
      const currentScrollTop = node?.scrollTop ?? latestScrollTopRef.current ?? 0;
      const snapshot = {
        scrollTop: currentScrollTop,
        ...overrides,
      };

      latestScrollTopRef.current = currentScrollTop;
      onRememberState?.(snapshot);
      return snapshot;
    },
    [onRememberState]
  );

  useEffect(() => {
    return () => {
      rememberFollowingState();
    };
  }, [rememberFollowingState]);

  const [profilePreferences, setProfilePreferences] = useState(() => {
    const initial = {};
    FOLLOWING_PROFILES.forEach((profile) => {
      initial[profile.id] = {
        notificationsEnabled: profile.notificationsEnabled !== false,
        isFollowing: true,
      };
    });
    return initial;
  });
  // Registro en memoria de qué perfiles deben animar su fila o controles tras
  // un cambio de estado reciente (seguir/notificaciones).
  const [visualFeedback, setVisualFeedback] = useState({});
  // Identificador del perfil para el que se está solicitando confirmación al
  // dejar de seguirlo. Mantener solo el id evita desincronizaciones si cambian
  // otros datos del perfil mientras el modal está abierto.
  const [pendingUnfollowId, setPendingUnfollowId] = useState(null);

  const profileDefaults = useMemo(() => {
    const defaults = new Map();
    FOLLOWING_PROFILES.forEach((profile) => {
      defaults.set(profile.id, {
        notificationsEnabled: profile.notificationsEnabled !== false,
      });
    });
    return defaults;
  }, []);

  const profiles = useMemo(
    () =>
      FOLLOWING_PROFILES.map((profile) => {
        const preferences = profilePreferences[profile.id] ?? {};
        const isFollowing = preferences.isFollowing !== false;
        const notificationsEnabled =
          preferences.notificationsEnabled !== false && isFollowing;

        return {
          ...profile,
          // Se replica el estado derivado para conservar la consistencia al
          // reutilizar los datos compartidos entre Home, Siguiendo y Profile.
          isFollowing,
          notificationsEnabled,
        };
      }),
    [profilePreferences]
  );

  // Perfil completo asociado al id pendiente de confirmación. Se recalcula al
  // cambiar la lista para que el modal muestre datos actualizados.
  const pendingUnfollowProfile = useMemo(
    () => profiles.find((profile) => profile.id === pendingUnfollowId) ?? null,
    [pendingUnfollowId, profiles]
  );

  const handleNavigate = (section) => {
    rememberFollowingState();
    onNavigateSection?.(section);
  };

  const handleAddNews = () => {
    const snapshot = rememberFollowingState();
    onRequestAddNews?.({
      originView: "following",
      originSection: "Siguiendo",
      stateSnapshot: snapshot,
    });
  };

  const handleLogout = () => {
    onLogout?.();
  };

  // Propaga el término buscado hacia la navegación central para abrir Explorar.
  const handleAsideSearchSubmit = (query) => {
    const snapshot = rememberFollowingState();
    onSubmitGlobalSearch?.(query, {
      originView: "following",
      originSection: "Siguiendo",
      stateSnapshot: snapshot,
    });
  };

  const handleToggleNotifications = (profileId) => {
    setProfilePreferences((previous) => {
      const current = previous[profileId] ?? {};
      if (current.isFollowing === false) {
        return previous;
      }

      const nextNotificationsEnabled = !(current.notificationsEnabled !== false);
      return {
        ...previous,
        [profileId]: {
          ...current,
          notificationsEnabled: nextNotificationsEnabled,
        },
      };
    });
    triggerVisualFeedback(profileId, "notifications");
  };

  // Aplica el estado de seguimiento indicado conservando las preferencias de
  // avisos cuando se vuelve a seguir a alguien.
  const updateFollowingState = (profileId, nextIsFollowing) => {
    setProfilePreferences((previous) => {
      const current = previous[profileId] ?? {};
      const defaults = profileDefaults.get(profileId) ?? {
        notificationsEnabled: true,
      };

      const nextNotificationsEnabled = nextIsFollowing
        ? current.notificationsEnabled ?? defaults.notificationsEnabled
        : false;

      return {
        ...previous,
        [profileId]: {
          ...current,
          isFollowing: nextIsFollowing,
          notificationsEnabled: nextNotificationsEnabled,
        },
      };
    });
    triggerVisualFeedback(profileId, "following");
  };

  // Solicita confirmación si ya se seguía el perfil; en caso contrario activa
  // el seguimiento directamente para mantener la interacción fluida.
  const handleToggleFollowing = (profileId) => {
    const currentPreferences = profilePreferences[profileId] ?? {};
    const isCurrentlyFollowing = currentPreferences.isFollowing !== false;

    if (isCurrentlyFollowing) {
      setPendingUnfollowId(profileId);
      return;
    }

    updateFollowingState(profileId, true);
  };

  // Cancela el cuadro de confirmación y mantiene el estado original.
  const handleCancelUnfollow = () => {
    setPendingUnfollowId(null);
  };

  // Confirma la acción pendiente y aplica el cambio de estado solicitado.
  const handleConfirmUnfollow = () => {
    if (!pendingUnfollowId) {
      return;
    }

    updateFollowingState(pendingUnfollowId, false);
    setPendingUnfollowId(null);
  };

  const handleOpenProfile = (profile) => {
    if (!profile) {
      return;
    }

    onOpenProfile?.(
      {
        id: profile.id,
        displayName: profile.displayName,
        handle: profile.handle,
      },
      {
        originSection: "Siguiendo",
        originView: "following",
        stateSnapshot: { scrollTop: latestScrollTopRef.current ?? 0 },
      }
    );
  };

  // Permite abrir la ficha del perfil pulsando cualquier punto de la fila
  // excepto los controles laterales que gestionan avisos y seguimiento.
  const handleRowClick = (event, profile) => {
    if (!profile) {
      return;
    }

    if (event?.target?.closest?.('[data-following-control="true"]')) {
      return;
    }

    handleOpenProfile(profile);
  };

  // Marca el perfil indicado para animar la fila o el control solicitado y
  // programa la limpieza automática del estado transitorio.
  const triggerVisualFeedback = (profileId, key) => {
    if (!profileId || !key) {
      return;
    }

    setVisualFeedback((previous) => {
      const next = { ...previous };
      const entry = { ...(next[profileId] ?? {}) };
      entry[key] = true;
      next[profileId] = entry;
      return next;
    });

    const mapKey = `${profileId}:${key}`;
    const existingTimeout = effectTimeoutsRef.current.get(mapKey);
    if (existingTimeout) {
      clearTimeout(existingTimeout);
    }

    const timeoutId = setTimeout(() => {
      setVisualFeedback((previous) => {
        const next = { ...previous };
        const entry = { ...(next[profileId] ?? {}) };
        delete entry[key];
        if (Object.keys(entry).length === 0) {
          delete next[profileId];
        } else {
          next[profileId] = entry;
        }
        return next;
      });
      effectTimeoutsRef.current.delete(mapKey);
    }, 700);

    effectTimeoutsRef.current.set(mapKey, timeoutId);
  };

  useEffect(() => {
    const timeouts = effectTimeoutsRef.current;
    return () => {
      timeouts.forEach((timeoutId) => {
        clearTimeout(timeoutId);
      });
      timeouts.clear();
    };
  }, []);

  // Permite cerrar el modal pulsando Escape para mantener la accesibilidad.
  useEffect(() => {
    if (!pendingUnfollowId) {
      return undefined;
    }

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        setPendingUnfollowId(null);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [pendingUnfollowId]);

  return (
    <div className={`${layoutStyles.page} ${styles.followingPage}`}>
      <div className={`${layoutStyles.layout} ${styles.followingLayout}`}>
        <NavigationSidebar
          className={layoutStyles.sidebarRail}
          activeSection={activeSection}
          isProfileNavActive={isProfileNavActive}
          onNavigate={handleNavigate}
          onAddNews={handleAddNews}
          onLogout={handleLogout}
        />

        <div
          ref={scrollContainerRef}
          className={`${layoutStyles.contentRegion} ${styles.contentArea}`.trim()}
        >
          <ThreeColumnLayout
            scrollContainerRef={scrollContainerRef}
            asideClassName={styles.asideRail}
            asideProps={{ "aria-label": "Contexto de tus suscripciones" }}
            main={
              <section className={styles.mainPanel} aria-label="Perfiles que sigues">
                <ul className={styles.profileList}>
                  {profiles.map((profile) => (
                    <li
                      key={profile.id}
                      className={styles.profileItem}
                      data-row-flash={
                        visualFeedback[profile.id]?.following ? "true" : "false"
                      }
                      onClick={(event) => handleRowClick(event, profile)}
                    >
                      <button
                        type="button"
                        className={styles.profileIdentityButton}
                        onClick={() => handleOpenProfile(profile)}
                      >
                        <span
                          className={`${avatarIndicatorStyles.wrapper} ${styles.profileAvatarWrapper}`.trim()}
                        >
                          {profile.avatarUrl ? (
                            <img
                              className={styles.profileAvatarImage}
                              src={profile.avatarUrl}
                              alt={`Avatar de ${profile.displayName}`}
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
                              <span
                                className={avatarIndicatorStyles.indicator}
                                aria-hidden="true"
                              ></span>
                              <span className={avatarIndicatorStyles.visuallyHidden}>
                                {`${profile.displayName} tiene publicaciones nuevas`}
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
                          onClick={() => handleToggleNotifications(profile.id)}
                          aria-pressed={profile.notificationsEnabled}
                          disabled={!profile.isFollowing}
                          data-active={profile.notificationsEnabled}
                          data-flash={
                            visualFeedback[profile.id]?.notifications
                              ? "true"
                              : "false"
                          }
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
                              ? `Desactivar avisos de ${profile.displayName}`
                              : `Activar avisos de ${profile.displayName}`}
                          </span>
                        </button>
                        <button
                          type="button"
                          className={styles.profileFollowButton}
                          onClick={() => handleToggleFollowing(profile.id)}
                          data-following={profile.isFollowing}
                          data-flash={
                            visualFeedback[profile.id]?.following ? "true" : "false"
                          }
                          data-following-control="true"
                          aria-label={
                            profile.isFollowing
                              ? `Dejar de seguir a ${profile.displayName}`
                              : `Seguir a ${profile.displayName}`
                          }
                        >
                          {/* Etiqueta visible que muestra "Siguiendo" y alterna a "Dejar de seguir" al pasar el cursor. */}
                          <span
                            className={styles.profileFollowLabelDefault}
                            aria-hidden="true"
                          >
                            {profile.isFollowing ? "Siguiendo" : "Seguir"}
                          </span>
                          {profile.isFollowing ? (
                            <span
                              className={styles.profileFollowLabelHover}
                              aria-hidden="true"
                            >
                              Dejar de seguir
                            </span>
                          ) : null}
                          <span className={avatarIndicatorStyles.visuallyHidden}>
                            {profile.isFollowing
                              ? `Dejar de seguir a ${profile.displayName}`
                              : `Seguir a ${profile.displayName}`}
                          </span>
                        </button>
                      </div>
                    </li>
                  ))}
                </ul>
              </section>
            }
            aside={
              <>
                <AsideSearch
                  className={styles.asideSearch}
                  onSubmit={handleAsideSearchSubmit}
                />
                {/* Panel de tendencias lateral coherente con el diseño original. */}
                <section className={styles.trendPanel} aria-labelledby="following-trends-title">
                  <div className={styles.trendPanelHeader}>
                    <h2 id="following-trends-title" className={styles.insightTitle}>
                      Tendencias relacionadas
                    </h2>
                    <button
                      type="button"
                      className={styles.insightLink}
                      onClick={() => handleNavigate("Explorar")}
                    >
                      Ver más
                      <i className="fa-solid fa-arrow-up-right-from-square" aria-hidden="true"></i>
                    </button>
                  </div>
                  <ol className={styles.trendList}>
                    {FOLLOWING_TRENDS.map((trend) => (
                      <li key={trend.id} className={styles.trendItem}>
                        <button
                          type="button"
                          className={styles.trendButton}
                          onClick={() => handleOpenTrend(trend)}
                        >
                          <span className={styles.trendTopic}>{trend.topic}</span>
                          <span className={styles.trendMeta}>{trend.meta}</span>
                        </button>
                      </li>
                    ))}
                  </ol>
                </section>

                <section
                  className={styles.suggestionPanel}
                  aria-labelledby="following-suggestions-title"
                >
                  <div className={styles.suggestionHeader}>
                    <h2 id="following-suggestions-title" className={styles.insightTitle}>
                      Sugerencias para ti
                    </h2>
                    <button
                      type="button"
                      className={styles.insightLink}
                      onClick={() => handleNavigate("Explorar")}
                    >
                      Ver todo
                      <i className="fa-solid fa-arrow-up-right-from-square" aria-hidden="true"></i>
                    </button>
                  </div>
                  <ul className={styles.suggestionList}>
                    {FOLLOWING_SUGGESTIONS.map((suggestion) => (
                      <li key={suggestion.id} className={styles.suggestionItem}>
                        <button
                          type="button"
                          className={styles.suggestionButton}
                          onClick={() => handleOpenProfile(suggestion)}
                        >
                          <span
                            className={`${avatarIndicatorStyles.wrapper} ${styles.suggestionAvatarWrapper}`.trim()}
                            style={{ "--avatar-color": suggestion.avatarColor }}
                          >
                            <span className={styles.suggestionAvatar} aria-hidden="true">
                              {suggestion.initials}
                            </span>
                            {suggestion.hasUnseenContent ? (
                              <>
                                <span
                                  className={avatarIndicatorStyles.indicator}
                                  aria-hidden="true"
                                ></span>
                                <span className={avatarIndicatorStyles.visuallyHidden}>
                                  {`${suggestion.displayName} tiene publicaciones nuevas`}
                                </span>
                              </>
                            ) : null}
                          </span>
                          <span className={styles.suggestionIdentity}>
                            <span className={styles.suggestionName}>
                              {suggestion.displayName}
                            </span>
                            <span className={styles.suggestionHandle}>
                              {suggestion.handle}
                            </span>
                          </span>
                        </button>
                        <button
                          type="button"
                          className={styles.suggestionFollow}
                          onClick={() => handleToggleFollowing(suggestion.id)}
                        >
                          Seguir
                        </button>
                      </li>
                    ))}
                  </ul>
                </section>

                <section className={styles.communityPanel} aria-labelledby="following-community-title">
                  <h2 id="following-community-title" className={styles.insightTitle}>
                    Comunidad activa
                  </h2>
                  <ul className={styles.communityList}>
                    {FOLLOWING_PROFILES.filter((profile) => profile.isFollowing).slice(0, 5).map((profile) => (
                      <li key={profile.id} className={styles.communityItem}>
                        <button
                          type="button"
                          className={styles.communityButton}
                          onClick={() => handleOpenProfile(profile)}
                        >
                          <span className={styles.communityName}>{profile.displayName}</span>
                          <span className={styles.communityHandle}>{profile.handle}</span>
                        </button>
                      </li>
                    ))}
                  </ul>
                </section>
              </>
            }
          />
        </div>
      </div>
      {/* Modal de confirmación específico de Siguiendo para replicar el estilo */}
      {pendingUnfollowProfile ? (
        <div className={styles.confirmOverlay} role="presentation">
          <div
            className={styles.confirmModal}
            role="dialog"
            aria-modal="true"
            aria-labelledby="unfollow-confirm-title"
            aria-describedby="unfollow-confirm-description"
          >
            <header className={styles.confirmHeader}>
              <h2 id="unfollow-confirm-title" className={styles.confirmTitle}>
                Dejar de seguir a {pendingUnfollowProfile.displayName}
              </h2>
            </header>
            <p id="unfollow-confirm-description" className={styles.confirmMessage}>
              Esta acción detendrá los avisos y la actividad destacada de este perfil en tu inicio.
              Podrás volver a seguirlo en cualquier momento desde su ficha.
            </p>
            <div className={styles.confirmActions}>
              <button
                type="button"
                className={styles.confirmSecondaryButton}
                onClick={handleCancelUnfollow}
              >
                Cancelar
              </button>
              <button
                type="button"
                className={styles.confirmPrimaryButton}
                onClick={handleConfirmUnfollow}
              >
                Dejar de seguir
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
