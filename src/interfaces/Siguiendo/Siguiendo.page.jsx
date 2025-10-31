import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";

import layoutStyles from "../../shared/styles/AppLayout.module.css";
import threeColumnStyles from "../../shared/styles/ThreeColumnLayout.module.css";
import avatarIndicatorStyles from "../../shared/styles/AvatarPresenceIndicator.module.css";
import tagStyles from "../../shared/styles/ProfileTags.module.css";
import styles from "./Siguiendo.module.css";
import { NavigationSidebar } from "../../components/NavigationSidebar";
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
}) {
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

  useEffect(() => {
    return () => {
      onRememberState?.({ scrollTop: latestScrollTopRef.current ?? 0 });
    };
  }, [onRememberState]);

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
          tags: Array.isArray(profile.tags) ? profile.tags : [],
        };
      }),
    [profilePreferences]
  );

  const handleNavigate = (section) => {
    onNavigateSection?.(section);
  };

  const handleAddNews = () => {
    onRequestAddNews?.();
  };

  const handleLogout = () => {
    onLogout?.();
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

  const handleToggleFollowing = (profileId) => {
    const currentPreferences = profilePreferences[profileId] ?? {};
    const isCurrentlyFollowing = currentPreferences.isFollowing !== false;

    if (isCurrentlyFollowing) {
      const shouldUnfollow = window.confirm(
        "¿Seguro que quieres dejar de seguir este perfil?"
      );

      if (!shouldUnfollow) {
        return;
      }
    }

    setProfilePreferences((previous) => {
      const current = previous[profileId] ?? {};
      const defaults = profileDefaults.get(profileId) ?? {
        notificationsEnabled: true,
      };
      const isFollowingBefore = current.isFollowing !== false;
      const nextIsFollowing = !isFollowingBefore;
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
          className={`${layoutStyles.contentRegion} ${threeColumnStyles.threeColumnLayout} ${styles.contentArea}`.trim()}
        >
          <div className={threeColumnStyles.threeColumnMain}>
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
                        {profile.tags.length > 0 ? (
                          <ul className={tagStyles.tagList}>
                            {profile.tags.map((tag) => (
                              <li key={tag} className={tagStyles.tagItem}>
                                {tag}
                              </li>
                            ))}
                          </ul>
                        ) : null}
                      </span>
                    </button>

                    <div className={styles.profileControls}>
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
                      >
                        {profile.isFollowing ? "Dejar de seguir" : "Seguir"}
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            </section>
          </div>

          <aside className={threeColumnStyles.threeColumnAside} aria-label="Contexto de tus suscripciones">
            <section className={styles.insightCard} aria-labelledby="following-trends-title">
              <div className={styles.insightHeader}>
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
                    <span className={styles.trendContext}>{trend.context}</span>
                    <span className={styles.trendTopic}>{trend.topic}</span>
                    <span className={styles.trendMeta}>{trend.meta}</span>
                  </li>
                ))}
              </ol>
            </section>

            <section className={styles.insightCard} aria-labelledby="following-suggestions-title">
              <div className={styles.insightHeader}>
                <h2 id="following-suggestions-title" className={styles.insightTitle}>
                  Sugerencias para seguir
                </h2>
                <button
                  type="button"
                  className={styles.insightLink}
                  onClick={() => handleNavigate("Explorar")}
                >
                  Explorar fuentes
                  <i className="fa-solid fa-users" aria-hidden="true"></i>
                </button>
              </div>
              <div className={styles.suggestionList}>
                {FOLLOWING_SUGGESTIONS.map((suggestion) => (
                  <button
                    key={suggestion.id}
                    type="button"
                    className={styles.suggestionItem}
                    onClick={() => handleOpenProfile(suggestion)}
                    aria-label={`Abrir perfil de ${suggestion.displayName}`}
                    style={{ "--avatar-color": suggestion.avatarColor }}
                  >
                    <span className={styles.suggestionAvatar} aria-hidden="true">
                      {suggestion.initials}
                    </span>
                    <div className={styles.suggestionMeta}>
                      <span className={styles.suggestionName}>{suggestion.displayName}</span>
                      <span className={styles.suggestionHandle}>{suggestion.handle}</span>
                      <span className={styles.suggestionReason}>{suggestion.reason}</span>
                    </div>
                    <span className={styles.suggestionAction}>Abrir ficha</span>
                  </button>
                ))}
              </div>
            </section>
          </aside>
        </div>
      </div>
    </div>
  );
}
