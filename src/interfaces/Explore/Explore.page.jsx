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
import { formatRelativeTime } from "../../shared/utils/date";

// Punto de referencia común para simular la primera aparición de las tendencias
// sin depender de la hora real del sistema.
const TREND_REFERENCE_TIME = new Date("2024-04-20T12:00:00Z").getTime();
const getInitials = (name) =>
  name
    .split(" ")
    .map((part) => part.charAt(0))
    .filter(Boolean)
    .slice(0, 2)
    .join("")
    .toUpperCase();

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
}) {
  const [activeTab, setActiveTab] = useState("para-ti");
  const [selectedTrendId, setSelectedTrendId] = useState(null);

  const activeTimeline = useMemo(
    () => exploreTimelines[activeTab] ?? exploreTimelines["para-ti"],
    [activeTab]
  );

  // Preparamos cada tendencia con los datos necesarios para la lista y el detalle.
  const decoratedTimelineEntries = useMemo(
    () =>
      (activeTimeline?.entries ?? []).map((trend, index) => {
        const voiceProfiles = (trend.voices ?? [])
          .map((id) => exploreVoiceProfiles[id])
          .filter(Boolean);
        const firstSeenAt = trend.firstSeenAt ?? computeTrendFirstSeenAt(trend.id, index);

        const firstSeenRelative = formatRelativeTime(firstSeenAt);

        return {
          ...trend,
          voiceProfiles,
          firstSeenAt,
          firstSeenRelative,
          firstSeenDisplay: firstSeenRelative ? `hace ${firstSeenRelative}` : "",
        };
      }),
    [activeTimeline]
  );

  // Al cambiar de pestaña volvemos a la vista original de exploración.
  useEffect(() => {
    setSelectedTrendId(null);
  }, [activeTab]);

  // Tendencia seleccionada para construir la vista de detalle.
  const selectedTrend = useMemo(
    () =>
      decoratedTimelineEntries.find((trend) => trend.id === selectedTrendId) ?? null,
    [decoratedTimelineEntries, selectedTrendId]
  );

  // Publicaciones que se mostrarán dentro de la vista de detalle.
  const selectedTrendPosts = useMemo(
    () => buildTrendPosts(selectedTrend),
    [selectedTrend]
  );

  // Formateamos la marca temporal para la cabecera del detalle.
  const selectedTrendFirstSeenRaw =
    selectedTrend?.firstSeenDisplay || selectedTrend?.firstSeenRelative || "";
  const selectedTrendFirstSeenText = selectedTrendFirstSeenRaw
    ? selectedTrendFirstSeenRaw.charAt(0).toUpperCase() + selectedTrendFirstSeenRaw.slice(1)
    : "";

  // Preparamos cada tendencia con los datos necesarios para la lista y el detalle.
  const decoratedTimelineEntries = useMemo(
    () =>
      timelineEntries.map((trend, index) => {
        const voiceProfiles = (trend.voices ?? [])
          .map((id) => exploreVoiceProfiles[id])
          .filter(Boolean);
        const firstSeenAt = trend.firstSeenAt ?? computeTrendFirstSeenAt(trend.id, index);

        const firstSeenRelative = formatRelativeTime(firstSeenAt);

        return {
          ...trend,
          voiceProfiles,
          firstSeenAt,
          firstSeenRelative,
          firstSeenDisplay: firstSeenRelative ? `hace ${firstSeenRelative}` : "",
        };
      }),
    [timelineEntries]
  );

  // Al cambiar de pestaña volvemos a la vista original de exploración.
  useEffect(() => {
    setSelectedTrendId(null);
  }, [activeTab]);

  // Tendencia seleccionada para construir la vista de detalle.
  const selectedTrend = useMemo(
    () =>
      decoratedTimelineEntries.find((trend) => trend.id === selectedTrendId) ?? null,
    [decoratedTimelineEntries, selectedTrendId]
  );

  // Publicaciones que se mostrarán dentro de la vista de detalle.
  const selectedTrendPosts = useMemo(
    () => buildTrendPosts(selectedTrend),
    [selectedTrend]
  );

  // Formateamos la marca temporal para la cabecera del detalle.
  const selectedTrendFirstSeenRaw =
    selectedTrend?.firstSeenDisplay || selectedTrend?.firstSeenRelative || "";
  const selectedTrendFirstSeenText = selectedTrendFirstSeenRaw
    ? selectedTrendFirstSeenRaw.charAt(0).toUpperCase() + selectedTrendFirstSeenRaw.slice(1)
    : "";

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
                    {selectedTrend ? (
                      <section
                        className={styles.trendDetail}
                        aria-label={`Detalle de ${selectedTrend.topic}`}
                      >
                        <header className={styles.trendDetailHeader}>
                          <button
                            type="button"
                            className={styles.trendDetailBack}
                            onClick={() => setSelectedTrendId(null)}
                          >
                            <i className="fa-solid fa-arrow-left" aria-hidden="true"></i>
                            Volver a tendencias
                          </button>
                          <span className={styles.trendDetailLabel}>Tendencia</span>
                          <h2 className={styles.trendDetailTitle}>{selectedTrend.topic}</h2>
                          <p className={styles.trendDetailDescription}>
                            {selectedTrend.description}
                          </p>
                          <div className={styles.trendDetailMeta}>
                            <time dateTime={selectedTrend.firstSeenAt}>
                              {selectedTrendFirstSeenText}
                            </time>
                            {selectedTrend.activity ? (
                              <>
                                <span className={styles.trendBullet} aria-hidden="true">
                                  &middot;
                                </span>
                                <span>{selectedTrend.activity}</span>
                              </>
                            ) : null}
                          </div>
                          {selectedTrend.voiceProfiles.length > 0 ? (
                            <ul
                              className={styles.trendDetailVoices}
                              aria-label={`Perfiles que participan en ${selectedTrend.topic}`}
                            >
                              {selectedTrend.voiceProfiles.map((profile) => (
                                <li key={`${selectedTrend.id}-${profile.name}`}>
                                  <span
                                    className={styles.trendDetailAvatar}
                                    style={{
                                      "--trend-avatar-accent":
                                        profile.accent ??
                                        "linear-gradient(135deg, #2563eb, #38bdf8)",
                                    }}
                                    aria-hidden="true"
                                  >
                                    {getInitials(profile.name)}
                                  </span>
                                  <div>
                                    <span className={styles.trendDetailName}>{profile.name}</span>
                                    <span className={styles.trendDetailRole}>{profile.role}</span>
                                  </div>
                                </li>
                              ))}
                            </ul>
                          ) : null}
                        </header>
                        <section
                          className={styles.trendDetailPosts}
                          aria-label="Publicaciones sobre la tendencia"
                        >
                          <h3>Conversaciones destacadas</h3>
                          <div className={styles.trendDetailPostList}>
                            {selectedTrendPosts.map((post) => (
                              <Post key={post.id} post={post} showComments />
                            ))}
                          </div>
                        </section>
                      </section>
                    ) : (
                      <section
                        className={styles.trendSection}
                        aria-label="Temas destacados"
                      >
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
                                  onClick={() => setSelectedTrendId(trend.id)}
                                >
                                  <div className={styles.trendText}>
                                    <span className={styles.trendTopic}>{trend.topic}</span>
                                    <p className={styles.trendDescription}>{trend.description}</p>
                                    {(hasVoiceProfiles || trend.activity) && (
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
                                        <div className={activityClasses.join(" ")}>
                                          <span className={styles.trendActivityText}>
                                            {trend.firstSeenDisplay || trend.firstSeenRelative}
                                          </span>
                                          {trend.activity ? (
                                            <>
                                              <span className={styles.trendBullet} aria-hidden="true">
                                                &middot;
                                              </span>
                                              <span className={styles.trendActivityText}>
                                                {trend.activity}
                                              </span>
                                            </>
                                          ) : null}
                                        </div>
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
                    )}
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
