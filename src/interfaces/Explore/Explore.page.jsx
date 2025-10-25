import { useMemo, useState } from "react";

import layoutStyles from "../../shared/styles/AppLayout.module.css";
import threeColumnStyles from "../../shared/styles/ThreeColumnLayout.module.css";
import styles from "./Explore.module.css";
import { NavigationSidebar } from "../../components/NavigationSidebar";
import SearchResultsView from "./SearchResults";
import {
  communityVoices,
  exploreTabs,
  exploreTimelines,
  exploreVoiceProfiles,
} from "./Explore.data";
import { getInitials, getTrendSinceLabel } from "../../shared/utils/trends";

export default function ExplorePage({
  activeSection,
  onNavigateSection,
  onLogout,
  onRequestAddNews,
  onOpenTrend,
}) {
  // La vista se abre en "Para ti" para respetar la nueva jerarquía
  // editorial donde las recomendaciones personalizadas encabezan
  // la navegación sin necesidad de desplazarse en el listado.
  const [activeTab, setActiveTab] = useState("para-ti");
  // Controla si se está mostrando la nueva interfaz de resultados de búsqueda.
  const [isSearchActive, setSearchActive] = useState(false);
  // Valor actual del campo de búsqueda para permitir reenviar consultas.
  const [searchInputValue, setSearchInputValue] = useState("");
  // Texto normalizado que se muestra en la cabecera de resultados.
  const [submittedQuery, setSubmittedQuery] = useState("");

  // Seleccionamos la línea temporal correspondiente a la pestaña activa.
  const activeTimeline = useMemo(
    () => exploreTimelines[activeTab] ?? exploreTimelines["para-ti"],
    [activeTab]
  );

  // En "Para ti" garantizamos que siempre haya contenido. Si la cronología
  // personalizada quedara vacía tomamos la historia principal de cada sección
  // disponible para construir un carrusel informativo de respaldo.
  const entriesToDisplay = useMemo(() => {
    const baseEntries = activeTimeline?.entries ?? [];
    if (baseEntries.length > 0) {
      return baseEntries;
    }

    if (activeTab !== "para-ti") {
      return [];
    }

    return exploreTabs
      .filter((tab) => tab.id !== "para-ti")
      .map((tab) => {
        const [topEntry] = exploreTimelines[tab.id]?.entries ?? [];
        if (!topEntry) {
          return null;
        }

        return {
          ...topEntry,
          id: `para-ti-fallback-${tab.id}-${topEntry.id}`,
          contextLabel:
            topEntry.contextLabel ?? `Selección de ${tab.label}`,
        };
      })
      .filter(Boolean);
  }, [activeTab, activeTimeline]);

  // Preparamos cada tendencia con los datos necesarios para la lista principal.
  const decoratedTimelineEntries = useMemo(
    () => {
      return entriesToDisplay.map((trend, index) => {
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
    [entriesToDisplay]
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

  // Activa la vista de resultados guardando el término introducido.
  const handleSearchSubmit = (event) => {
    event?.preventDefault?.();
    const normalizedQuery = searchInputValue.trim();
    setSubmittedQuery(normalizedQuery);
    setSearchActive(true);
  };

  // Restaura la vista principal de explorar y limpia el campo de búsqueda.
  const handleCloseSearch = () => {
    setSearchActive(false);
    setSearchInputValue("");
    setSubmittedQuery("");
  };

  if (isSearchActive) {
    return (
      <SearchResultsView
        activeSection={activeSection}
        searchValue={searchInputValue}
        submittedQuery={submittedQuery}
        onSearchValueChange={setSearchInputValue}
        onSubmitSearch={handleSearchSubmit}
        onBack={handleCloseSearch}
        onNavigateSection={handleNavigate}
        onLogout={handleLogout}
        onRequestAddNews={handleAddNews}
      />
    );
  }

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
                  <form className={styles.searchRow} onSubmit={handleSearchSubmit}>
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
                        value={searchInputValue}
                        onChange={(event) => setSearchInputValue(event.target.value)}
                      />
                    </label>
                  </form>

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
                                    {trend.contextLabel ? (
                                      <span className={styles.trendContext}>
                                        {trend.contextLabel}
                                      </span>
                                    ) : null}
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
