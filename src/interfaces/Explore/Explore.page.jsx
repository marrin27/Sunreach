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
const getInitials = (name) =>
  name
    .split(" ")
    .map((part) => part.charAt(0))
    .filter(Boolean)
    .slice(0, 2)
    .join("")
    .toUpperCase();

// Fecha de referencia fija para obtener horas "anteriores" de manera consistente en
// la interfaz, independientemente de la hora real del sistema.
const TREND_REFERENCE_TIME = new Date("2024-04-20T12:00:00Z").getTime();

// Formateador compacto para mostrar "15 abr · 10:45" en la lista y en el detalle.
const TREND_FIRST_SEEN_FORMATTER = new Intl.DateTimeFormat("es-ES", {
  day: "numeric",
  month: "short",
  hour: "2-digit",
  minute: "2-digit",
});

// Colección de voces de respaldo para garantizar que siempre haya al menos tres
// perfiles disponibles cuando una tendencia no define voces concretas.
const FALLBACK_VOICE_PROFILES = Object.values(exploreVoiceProfiles);

// Calcula una marca temporal pseudoaleatoria, pero estable, en función del índice de
// la tendencia. Esto permite añadir la hora de aparición sin tener que tocar todo el
// conjunto de datos de prueba.
function computeTrendFirstSeenAt(trendId, position) {
  const hash = trendId
    .split("")
    .reduce((accumulator, char) => accumulator + char.charCodeAt(0), 0);
  const minutesOffset = position * 47 + (hash % 11) * 6;
  return new Date(TREND_REFERENCE_TIME - minutesOffset * 60 * 1000).toISOString();
}

// Convierte una fecha ISO en la etiqueta corta usada tanto en la lista como en el
// panel de detalle de tendencias.
function formatTrendFirstSeenLabel(value) {
  const date = value ? new Date(value) : null;
  if (!date || Number.isNaN(date.getTime())) {
    return "";
  }
  return TREND_FIRST_SEEN_FORMATTER.format(date);
}

// Garantiza que cualquier perfil tenga un identificador social utilizable aunque el
// dato no esté presente en el fichero de fixtures.
function ensureHandle(profile) {
  if (profile?.handle) {
    return profile.handle;
  }
  const base = profile?.name
    ? profile.name
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .replace(/[^a-zA-Z0-9 ]/g, "")
        .trim()
        .toLowerCase()
        .replace(/\s+/g, "")
    : "voz";
  return `@${base || "voz"}`;
}

// Genera publicaciones con comentarios derivados de los perfiles vinculados a la
// tendencia seleccionada para alimentar el componente Post reutilizado.
function buildTrendPosts(trend) {
  if (!trend) {
    return [];
  }

  const now = Date.now();
  const participants = (trend.voiceProfiles?.length ?? 0) >= 3
    ? trend.voiceProfiles
    : FALLBACK_VOICE_PROFILES.slice(0, 3);

  return participants.slice(0, 3).map((profile, index) => {
    const postedAtDate = new Date(now - (index * 55 + 25) * 60 * 1000);
    const postedAt = postedAtDate.toISOString();
    const commentAuthor = participants[(index + 1) % participants.length];
    const replyAuthor = participants[(index + 2) % participants.length];
    const commentTime = new Date(postedAtDate.getTime() + 18 * 60 * 1000).toISOString();
    const replyTime = new Date(postedAtDate.getTime() + 26 * 60 * 1000).toISOString();

    return {
      id: `${trend.id}-post-${index + 1}`,
      displayName: profile.name,
      handle: ensureHandle(profile),
      initials: getInitials(profile.name),
      tone: profile.role,
      postedAt,
      time: formatRelativeTime(postedAt, { now }),
      text: `${profile.role} comparte novedades sobre ${trend.topic}. ${trend.description}`,
      media: index === 0 ? trend.media ?? null : null,
      stats: {
        replies: 8 + index * 2,
        retweets: 24 + index * 6,
        likes: 168 + index * 24,
        dislikes: index,
        views: 3200 + index * 540,
      },
      comments: [
        {
          id: `${trend.id}-post-${index + 1}-comment-1`,
          displayName: commentAuthor.name,
          handle: ensureHandle(commentAuthor),
          initials: getInitials(commentAuthor.name),
          postedAt: commentTime,
          text: `Estamos recogiendo testimonios para ampliar ${trend.topic.toLowerCase()}. ¿Alguien más se suma?`,
          likes: 18 + index * 3,
          dislikes: index,
          replies: [
            {
              id: `${trend.id}-post-${index + 1}-reply-1`,
              displayName: replyAuthor.name,
              handle: ensureHandle(replyAuthor),
              initials: getInitials(replyAuthor.name),
              postedAt: replyTime,
              text: `Aporto material de apoyo y fotos recientes para contextualizar ${trend.topic.toLowerCase()}.`,
              likes: 6 + index * 2,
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

  const timelineEntries = activeTimeline.entries ?? [];

  // Enriquecemos cada tendencia con los perfiles completos, la fecha de primera
  // aparición y su etiqueta formateada para reutilizar los datos en la lista y en el
  // detalle sin duplicar cálculos.
  const decoratedTimelineEntries = useMemo(
    () =>
      timelineEntries.map((trend, index) => {
        const voiceProfiles = (trend.voices ?? [])
          .map((id) => exploreVoiceProfiles[id])
          .filter(Boolean);
        const firstSeenAt = trend.firstSeenAt ?? computeTrendFirstSeenAt(trend.id, index);

        return {
          ...trend,
          voiceProfiles,
          firstSeenAt,
          firstSeenLabel: formatTrendFirstSeenLabel(firstSeenAt),
        };
      }),
    [timelineEntries]
  );

  // Siempre mantenemos una tendencia seleccionada para alimentar el panel de detalle.
  useEffect(() => {
    if (decoratedTimelineEntries.length === 0) {
      setSelectedTrendId(null);
      return;
    }

    setSelectedTrendId((previous) => {
      if (previous && decoratedTimelineEntries.some((trend) => trend.id === previous)) {
        return previous;
      }
      return decoratedTimelineEntries[0].id;
    });
  }, [decoratedTimelineEntries]);

  // Tendencia activa cuyos datos se mostrarán en la columna lateral.
  const selectedTrend = useMemo(
    () =>
      decoratedTimelineEntries.find((trend) => trend.id === selectedTrendId) ?? null,
    [decoratedTimelineEntries, selectedTrendId]
  );

  // Publicaciones generadas en caliente para ilustrar la conversación de la tendencia.
  const selectedTrendPosts = useMemo(
    () => buildTrendPosts(selectedTrend),
    [selectedTrend]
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
                    <section
                      className={styles.trendSection}
                      aria-label="Temas destacados"
                    >
                      <ul className={styles.trendList}>
                        {decoratedTimelineEntries.map((trend) => {
                          const voiceProfiles = trend.voiceProfiles ?? [];
                          const voiceNames = voiceProfiles.map(
                            (profile) => profile.name
                          );
                          const voiceGroupProps = voiceProfiles.length
                            ? {
                                role: "group",
                                "aria-label": `Perfiles que difunden ${trend.topic}: ${voiceNames.join(", ")}`,
                              }
                            : { "aria-hidden": true };

                          const trendItemClasses = [styles.trendItem];

                          if (trend.media) {
                            trendItemClasses.push(styles.trendItemWithMedia);
                          }

                          if (trend.id === selectedTrendId) {
                            trendItemClasses.push(styles.trendItemActive);
                          }

                          return (
                            <li
                              key={trend.id}
                            >
                              <button
                                type="button"
                                className={`${trendItemClasses.join(" ")} ${styles.trendItemButton}`}
                                onClick={() => setSelectedTrendId(trend.id)}
                                aria-pressed={trend.id === selectedTrendId}
                              >
                                <div className={styles.trendText}>
                                  <span className={styles.trendTopic}>{trend.topic}</span>
                                  <p className={styles.trendDescription}>{trend.description}</p>
                                  {(voiceProfiles.length > 0 || trend.activity) && (
                                    <div className={styles.trendFooter}>
                                      {voiceProfiles.length > 0 && (
                                        <div
                                          className={styles.trendAvatars}
                                          {...voiceGroupProps}
                                        >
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
                                      <div className={styles.trendMeta}>
                                        <time
                                          className={styles.trendFirstSeen}
                                          dateTime={trend.firstSeenAt}
                                        >
                                          {trend.firstSeenLabel}
                                        </time>
                                        {trend.activity && (
                                          <>
                                            <span
                                              className={styles.trendBullet}
                                              aria-hidden="true"
                                            >
                                              &middot;
                                            </span>
                                            <span className={styles.trendActivityText}>
                                              {trend.activity}
                                            </span>
                                          </>
                                        )}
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
                  </div>
                  {selectedTrend ? (
                    <aside
                      className={styles.trendDetailPanel}
                      aria-label={`Detalle de ${selectedTrend.topic}`}
                    >
                      <header className={styles.trendDetailHeader}>
                        <div className={styles.trendDetailMeta}>
                          <span className={styles.trendDetailLabel}>Primera aparición</span>
                          <time dateTime={selectedTrend.firstSeenAt}>
                            {selectedTrend.firstSeenLabel}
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
                        <h2 className={styles.trendDetailTopic}>{selectedTrend.topic}</h2>
                        <p className={styles.trendDetailDescription}>
                          {selectedTrend.description}
                        </p>
                        {selectedTrend.voiceProfiles.length > 0 ? (
                          <ul
                            className={styles.trendDetailVoices}
                            role="list"
                            aria-label={`Perfiles vinculados a ${selectedTrend.topic}`}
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
                                <div className={styles.trendDetailPerson}>
                                  <span className={styles.trendDetailName}>
                                    {profile.name}
                                  </span>
                                  <span className={styles.trendDetailHandle}>
                                    {ensureHandle(profile)}
                                  </span>
                                  <span className={styles.trendDetailRole}>
                                    {profile.role}
                                  </span>
                                </div>
                              </li>
                            ))}
                          </ul>
                        ) : null}
                        {selectedTrend.media ? (
                          <figure className={styles.trendDetailMedia}>
                            <img
                              src={selectedTrend.media}
                              alt={selectedTrend.mediaAlt ?? ""}
                              loading="lazy"
                            />
                          </figure>
                        ) : null}
                      </header>
                      <section className={styles.trendDetailPosts} aria-label="Publicaciones sobre la tendencia">
                        <h3>Conversaciones destacadas</h3>
                        <div className={styles.trendDetailPostList}>
                          {selectedTrendPosts.map((post) => (
                            <Post key={post.id} post={post} showComments />
                          ))}
                        </div>
                      </section>
                    </aside>
                  ) : null}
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
