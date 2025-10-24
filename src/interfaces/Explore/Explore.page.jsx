import { useEffect, useMemo, useState } from "react";

import layoutStyles from "../../shared/styles/AppLayout.module.css";
import threeColumnStyles from "../../shared/styles/ThreeColumnLayout.module.css";
import styles from "./Explore.module.css";
import { NavigationSidebar } from "../../components/NavigationSidebar";
import { Post } from "../../components/Post";
import {
  communityVoices,
  exploreTabs,
  exploreTimelines,
  exploreVoiceProfiles,
} from "./Explore.data";
import { getInitials, getTrendSinceLabel } from "../../shared/utils/trends";

// Calcula una marca temporal determinista para cada tendencia.
function computeTrendFirstSeenAt(trendId, position) {
  const hash = trendId
    .split("")
    .reduce((sum, character) => sum + character.charCodeAt(0), 0);
  const minutesOffset = position * 37 + (hash % 9) * 4;
  return new Date(TREND_REFERENCE_TIME - minutesOffset * 60 * 1000).toISOString();
}

// Genera posts de ejemplo que aprovechan los perfiles de la tendencia
// seleccionada para mostrar conversaciones con comentarios y réplicas.
function buildTrendPosts(trend) {
  if (!trend) {
    return [];
  }

  const now = Date.now();
  const participants = trend.voiceProfiles.length
    ? trend.voiceProfiles
    : Object.values(exploreVoiceProfiles);

  const buildHandle = (name) =>
    `@${name
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-zA-Z0-9 ]/g, "")
      .trim()
      .toLowerCase()
      .replace(/\s+/g, "") || "voz"}`;

  return participants.slice(0, 3).map((profile, index) => {
    const postedAtDate = new Date(now - (index * 45 + 20) * 60 * 1000);
    const postedAt = postedAtDate.toISOString();
    const commentAuthor = participants[(index + 1) % participants.length];
    const replyAuthor = participants[(index + 2) % participants.length];

    return {
      id: `${trend.id}-post-${index + 1}`,
      displayName: profile.name,
      handle: buildHandle(profile.name),
      initials: getInitials(profile.name),
      tone: profile.role,
      postedAt,
      time: formatRelativeTime(postedAt, { now }),
      text: `${profile.role} comenta sobre ${trend.topic}. ${trend.description}`,
      media: index === 0 ? trend.media ?? null : null,
      stats: {
        replies: 6 + index * 3,
        retweets: 18 + index * 5,
        likes: 140 + index * 30,
        dislikes: index,
        views: 2800 + index * 500,
      },
      comments: [
        {
          id: `${trend.id}-post-${index + 1}-comment-1`,
          displayName: commentAuthor.name,
          handle: buildHandle(commentAuthor.name),
          initials: getInitials(commentAuthor.name),
          postedAt: new Date(postedAtDate.getTime() + 12 * 60 * 1000).toISOString(),
          text: `Sumo contexto adicional para ${trend.topic.toLowerCase()} y coordino aportes vecinales.`,
          likes: 12 + index * 2,
          dislikes: 0,
          replies: [
            {
              id: `${trend.id}-post-${index + 1}-reply-1`,
              displayName: replyAuthor.name,
              handle: buildHandle(replyAuthor.name),
              initials: getInitials(replyAuthor.name),
              postedAt: new Date(postedAtDate.getTime() + 22 * 60 * 1000).toISOString(),
              text: `Comparto testimonios y evidencias para seguir la conversación sobre ${trend.topic.toLowerCase()}.`,
              likes: 5 + index * 2,
              dislikes: 0,
            },
          ],
        },
      ],
    };
  });
}

export default function ExplorePage({
  activeSection,
  onNavigateSection,
  onLogout,
  onRequestAddNews,
  onOpenTrend,
}) {
  const [activeTab, setActiveTab] = useState("para-ti");
  const [selectedTrendId, setSelectedTrendId] = useState(null);

  // Seleccionamos la línea temporal correspondiente a la pestaña activa.
  const activeTimeline = useMemo(
    () => exploreTimelines[activeTab] ?? exploreTimelines["para-ti"],
    [activeTab]
  );

  // Preparamos cada tendencia con los datos necesarios para la lista principal.
  const decoratedTimelineEntries = useMemo(
    () => {
      return (activeTimeline?.entries ?? []).map((trend, index) => {
        const voiceProfiles = (trend.voices ?? [])
          .map((id) => exploreVoiceProfiles[id])
          .filter(Boolean);
        // Inventamos una etiqueta de tiempo relativa fija para cada tendencia,
        // evitando cálculos con fechas reales tal y como solicita el encargo.
        const firstSeenLabel = getTrendSinceLabel(trend, index);
        // Combinamos el tiempo transcurrido con el total de publicaciones en un
        // mismo texto para reutilizar el estilo del contador original.
        const activityLabelParts = [firstSeenLabel, trend.activity].filter(Boolean);
        const activityLabel = activityLabelParts.join(" · ");

        return {
          ...trend,
          voiceProfiles,
          firstSeenLabel,
          activityLabel,
        };
      });
    },
    [activeTimeline]
  );

  const handleNavigate = (label) => {
    onNavigateSection?.(label);
  };

  const handleLogout = () => {
    onLogout?.();
  };

  const handleAddNews = () => {
    onRequestAddNews?.();
  };

  return (
    <div className={`${layoutStyles.page} ${styles.explorePage}`}>
      <div className={`${layoutStyles.layout} ${styles.exploreLayout}`}>
        <NavigationSidebar
          className={layoutStyles.sidebarRail}
          activeSection={activeSection}
          onNavigate={handleNavigate}
          onAddNews={handleAddNews}
          onLogout={handleLogout}
        />

        <div
          className={`${layoutStyles.contentRegion} ${threeColumnStyles.threeColumnLayout} ${styles.contentArea}`.trim()}
        >
          <div className={threeColumnStyles.threeColumnMain}>
            <section className={styles.exploreFeed} aria-label="Descubrimiento">
              <div className={styles.scrollArea}>
                <div className={styles.stickyRegion}>
                  <div className={styles.searchRow}>
                    <button
                      type="button"
                      className={styles.filterButton}
                      aria-label="Abrir filtros de exploración"
                    >
                      <i className="fa-solid fa-sliders" aria-hidden="true"></i>
                    </button>
                    <label className={styles.search}>
                      <i
                        className="fa-solid fa-magnifying-glass"
                        aria-hidden="true"
                      ></i>
                      <input
                        type="search"
                        placeholder="Buscar noticias"
                        aria-label="Buscar noticias"
                      />
                    </label>
                  </div>

                  <div
                    className={styles.tablist}
                    role="tablist"
                    aria-label="Secciones de exploración"
                  >
                    {exploreTabs.map((tab) => {
                      const isActive = tab.id === activeTab;
                      return (
                        <button
                          key={tab.id}
                          type="button"
                          role="tab"
                          aria-selected={isActive}
                          className={`${styles.tabButton} ${
                            isActive ? styles.tabButtonActive : ""
                          }`.trim()}
                          onClick={() => setActiveTab(tab.id)}
                        >
                          {tab.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className={styles.timeline}>
                  <div className={styles.mainColumn}>
                    <section className={styles.trendSection} aria-label="Temas destacados">
                      <ul className={styles.trendList}>
                          {decoratedTimelineEntries.map((trend) => {
                            const voiceProfiles = trend.voiceProfiles;
                            const hasVoiceProfiles = voiceProfiles.length > 0;
                            const voiceNames = voiceProfiles.map((profile) => profile.name);
                            const voiceGroupProps = voiceProfiles.length
                              ? {
                                  role: "group",
                                  "aria-label": `Perfiles que difunden ${trend.topic}: ${voiceNames.join(", ")}`,
                                }
                              : { "aria-hidden": true };

                            const trendItemClasses = [styles.trendItem];
                            const activityClasses = [styles.trendActivity];

                            if (hasVoiceProfiles) {
                              activityClasses.push(styles.trendActivityWithSpacing);
                            }

                            if (trend.media) {
                              trendItemClasses.push(styles.trendItemWithMedia);
                            }

                            return (
                              <li key={trend.id}>
                                <button
                                  type="button"
                                  className={`${trendItemClasses.join(" ")} ${styles.trendItemButton}`.trim()}
                                  onClick={() => onOpenTrend?.(trend.id)}
                                >
                                  <div className={styles.trendText}>
                                    <span className={styles.trendTopic}>{trend.topic}</span>
                                    <p className={styles.trendDescription}>{trend.description}</p>
                                    {(hasVoiceProfiles || trend.activityLabel) && (
                                      <div className={styles.trendFooter}>
                                        {hasVoiceProfiles && (
                                          <div className={styles.trendAvatars} {...voiceGroupProps}>
                                            {voiceProfiles.map((profile, index) => (
                                              <span
                                                key={`${trend.id}-${profile.name}-${index}`}
                                                className={styles.trendAvatar}
                                                style={{
                                                  "--trend-avatar-accent":
                                                    profile.accent ??
                                                    "linear-gradient(135deg, #2563eb, #38bdf8)",
                                                }}
                                                aria-hidden="true"
                                                title={`${profile.name} · ${profile.role}`}
                                              >
                                                {getInitials(profile.name)}
                                              </span>
                                            ))}
                                          </div>
                                        )}
                                        {trend.activityLabel ? (
                                          <div className={activityClasses.join(" ")}>
                                            {hasVoiceProfiles ? (
                                              <span className={styles.trendBullet} aria-hidden="true">
                                                &middot;
                                              </span>
                                            ) : null}
                                            <span className={styles.trendActivityText}>
                                              {trend.activityLabel}
                                            </span>
                                          </div>
                                        ) : null}
                                      </div>
                                    )}
                                  </div>
                                  {trend.media && (
                                    <figure className={styles.trendMedia}>
                                      <img
                                        src={trend.media}
                                        alt={trend.mediaAlt ?? ""}
                                        loading="lazy"
                                      />
                                    </figure>
                                  )}
                                </button>
                              </li>
                            );
                          })}
                        </ul>
                        <button type="button" className={styles.showMore}>
                          Mostrar más
                        </button>
                    </section>
                  </div>
                </div>
              </div>
            </section>
          </div>

          <aside
            className={`${threeColumnStyles.threeColumnAside} ${styles.rightRail}`.trim()}
            aria-label="Comunidad"
          >
            <section className={styles.panel}>
              <h2 className={styles.panelTitle}>Creadoras destacadas</h2>
              <ul className={styles.voiceList}>
                {communityVoices.map((voice) => (
                  <li key={voice.id} className={styles.voiceItem}>
                    <div
                      className={styles.voiceAvatar}
                      aria-hidden="true"
                      style={{ "--voice-accent": voice.accent }}
                    >
                      {getInitials(voice.name)}
                    </div>
                    <div className={styles.voiceInfo}>
                      <span className={styles.voiceName}>{voice.name}</span>
                      <span className={styles.voiceHandle}>{voice.handle}</span>
                      <p className={styles.voiceBio}>{voice.bio}</p>
                    </div>
                    <button type="button" className={styles.voiceAction}>
                      Seguir
                    </button>
                  </li>
                ))}
              </ul>
              <button type="button" className={styles.showMoreLink}>
                Ver todas las recomendaciones
              </button>
            </section>
          </aside>
        </div>
      </div>
    </div>
  );
}
