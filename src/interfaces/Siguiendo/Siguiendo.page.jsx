import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";

import layoutStyles from "../../shared/styles/AppLayout.module.css";
import threeColumnStyles from "../../shared/styles/ThreeColumnLayout.module.css";
import avatarIndicatorStyles from "../../shared/styles/AvatarPresenceIndicator.module.css";
import styles from "./Siguiendo.module.css";
import { NavigationSidebar } from "../../components/NavigationSidebar";
import {
  FOLLOWING_PROFILES,
  FOLLOWING_TRENDS,
  FOLLOWING_SUGGESTIONS,
} from "./Siguiendo.data";
import { formatNumber } from "../../shared/utils/date";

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
          followerLabel: `${formatNumber(profile.followerCount)} seguidores`,
          isFollowing,
          notificationsEnabled,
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
  };

  const handleToggleFollowing = (profileId) => {
    setProfilePreferences((previous) => {
      const current = previous[profileId] ?? {};
      const defaults = profileDefaults.get(profileId) ?? {
        notificationsEnabled: true,
      };
      const isCurrentlyFollowing = current.isFollowing !== false;
      const nextIsFollowing = !isCurrentlyFollowing;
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
            <section className={styles.mainPanel} aria-labelledby="following-heading">
              <header className={styles.mainHeader}>
                <h1 id="following-heading" className={styles.mainTitle}>
                  Siguiendo
                </h1>
                <p className={styles.mainSubtitle}>
                  Gestiona avisos y accesos directos a tus medios verificados.
                </p>
              </header>

              <ul className={styles.profileList}>
                {profiles.map((profile) => (
                  <li key={profile.id} className={styles.profileItem}>
                    <div className={styles.profileIdentity}>
                      <button
                        type="button"
                        className={styles.profileAvatarButton}
                        onClick={() => handleOpenProfile(profile)}
                        aria-label={`Abrir perfil de ${profile.displayName}`}
                      >
                        <span
                          className={`${avatarIndicatorStyles.wrapper} ${styles.profileAvatarWrapper}`.trim()}
                        >
                          <span
                            className={styles.profileAvatar}
                            style={{ "--avatar-color": profile.avatarColor }}
                            aria-hidden="true"
                          >
                            {profile.initials}
                          </span>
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
                      </button>

                      <div className={styles.profileText}>
                        <div className={styles.profileNameRow}>
                          <button
                            type="button"
                            className={styles.profileNameButton}
                            onClick={() => handleOpenProfile(profile)}
                            aria-label={`Abrir perfil de ${profile.displayName}`}
                          >
                            {profile.displayName}
                          </button>
                          <span className={styles.profileHandle}>{profile.handle}</span>
                        </div>
                        <div className={styles.profileMeta}>
                          <span>{profile.followerLabel}</span>
                          <span
                            className={styles.profileStatus}
                            data-active={profile.isFollowing}
                          >
                            {profile.isFollowing
                              ? "Siguiendo"
                              : "Ya no sigues a este medio"}
                          </span>
                        </div>
                        {profile.summary ? (
                          <p className={styles.profileSummary}>{profile.summary}</p>
                        ) : null}
                      </div>
                    </div>

                    <div className={styles.profileControls}>
                      <button
                        type="button"
                        className={`${styles.controlButton} ${
                          profile.notificationsEnabled
                            ? styles.controlButtonActive
                            : styles.controlButtonMuted
                        }`.trim()}
                        onClick={() => handleToggleNotifications(profile.id)}
                        aria-pressed={profile.notificationsEnabled}
                        disabled={!profile.isFollowing}
                      >
                        {profile.notificationsEnabled
                          ? "Avisos activados"
                          : "Avisos desactivados"}
                      </button>
                      <button
                        type="button"
                        className={`${styles.controlButton} ${styles.controlButtonDanger}`.trim()}
                        onClick={() => handleToggleFollowing(profile.id)}
                      >
                        {profile.isFollowing ? "Dejar de seguir" : "Volver a seguir"}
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
