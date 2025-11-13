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
import styles from "./Explore.module.css";
import { NavigationSidebar } from "../../components/NavigationSidebar";
import FeaturedSourcesPanel from "../../components/FeaturedSourcesPanel";
import SearchResultsView from "./SearchResults";
import {
  communityVoices,
  exploreTabs,
  exploreTimelines,
  exploreVoiceProfiles,
} from "./Explore.data";
import { getInitials, getTrendSinceLabel } from "../../shared/utils/trends";
import {
  searchSuggestionProfiles,
  searchSuggestionQuickActions,
} from "./SearchSuggestions.data";
import {
  CURRENT_PROFILE_HANDLE,
  getProfileByHandle,
} from "../../shared/data/profiles";

export default function ExplorePage({
  activeSection,
  onNavigateSection,
  onLogout,
  onRequestAddNews,
  onOpenTrend,
  onOpenProfile,
  initialActiveTab = "para-ti",
  initialScrollTop = 0,
  onRememberState,
  isProfileNavActive = false,
  pendingSearchQuery = null,
  onPendingSearchHandled,
  onExitSearch,
}) {
  // La vista arranca en la pestaña indicada desde la navegación principal para
  // recuperar el contexto previo cuando se regresa desde un detalle.
  const [activeTab, setActiveTab] = useState(initialActiveTab);
  // Controla si se está mostrando la nueva interfaz de resultados de búsqueda.
  const [isSearchActive, setSearchActive] = useState(false);
  // Valor actual del campo de búsqueda para permitir reenviar consultas.
  const [searchInputValue, setSearchInputValue] = useState("");
  // Texto normalizado que se muestra en la cabecera de resultados.
  const [submittedQuery, setSubmittedQuery] = useState("");
  // Bandera que indica si el campo posee foco para decidir cuándo mostrar el
  // menú contextual con sugerencias inspiradas en X/Twitter.
  const [isSearchFocused, setSearchFocused] = useState(false);
  // Índice resaltado en la lista de sugerencias para permitir navegación con
  // teclado, replicando el comportamiento observado en la captura.
  const [highlightedSuggestionIndex, setHighlightedSuggestionIndex] =
    useState(0);
  // Referencia a un temporizador empleado para retrasar el cierre del panel de
  // sugerencias al perder el foco y permitir seleccionar elementos con clic.
  const blurTimeoutRef = useRef(null);
  // Conserva la última pestaña y posición del scroll para informar a la aplicación
  // principal incluso si el componente se desmonta por navegar a otra vista.
  const latestStateRef = useRef({
    activeTab: initialActiveTab,
    scrollTop: initialScrollTop,
  });
  // Contenedor desplazable global para fijar el aside y registrar el scroll general.
  const contentRegionRef = useRef(null);
  // Referencia al contenedor con scroll para poder guardar y restaurar la
  // posición cuando se abandona la vista hacia un detalle y se regresa después.
  const scrollAreaRef = useRef(null);

  // Sincronizamos la pestaña activa si la vista recibe un estado recordado.
  useEffect(() => {
    setActiveTab(initialActiveTab);
    latestStateRef.current.activeTab = initialActiveTab;
  }, [initialActiveTab]);

  // Alineamos el registro del scroll cada vez que cambia la pestaña en ejecución.
  useEffect(() => {
    latestStateRef.current.activeTab = activeTab;
  }, [activeTab]);

  // Escuchamos el desplazamiento del listado principal para almacenar la posición actual.
  useEffect(() => {
    const node = scrollAreaRef.current;
    if (!node) {
      return undefined;
    }

    const handleScroll = () => {
      latestStateRef.current.scrollTop = node.scrollTop;
    };

    node.addEventListener("scroll", handleScroll, { passive: true });
    latestStateRef.current.scrollTop = node.scrollTop;

    return () => {
      node.removeEventListener("scroll", handleScroll);
    };
  }, []);

  // Liberamos el temporizador cuando el componente se desmonta para evitar
  // que se intente actualizar el estado una vez destruido.
  useEffect(() => {
    return () => {
      if (blurTimeoutRef.current) {
        clearTimeout(blurTimeoutRef.current);
        blurTimeoutRef.current = null;
      }
    };
  }, []);

  // Permite compartir con la aplicación el punto exacto del listado para que
  // pueda restaurarse al regresar desde un detalle o desde otra sección.
  const rememberExploreState = useCallback(
    (overrides = {}) => {
      const node = scrollAreaRef.current;
      const currentScrollTop = node?.scrollTop ?? latestStateRef.current.scrollTop ?? 0;
      const stateSnapshot = {
        ...latestStateRef.current,
        scrollTop: currentScrollTop,
        ...overrides,
      };

      latestStateRef.current = stateSnapshot;
      onRememberState?.(stateSnapshot);
      return stateSnapshot;
    },
    [onRememberState]
  );

  // Guardamos el último estado visible justo antes de desmontar la vista.
  useEffect(() => {
    return () => {
      rememberExploreState();
    };
  }, [rememberExploreState]);

  // Cuando la vista vuelve a mostrarse aseguramos que el scroll regrese a la
  // posición recordada sin animaciones, evitando saltos perceptibles.
  useLayoutEffect(() => {
    if (isSearchActive) {
      return undefined;
    }

    const node = scrollAreaRef.current;
    if (!node) {
      return undefined;
    }

    const targetScrollTop = initialScrollTop ?? 0;
    const currentScrollTop = node.scrollTop ?? 0;

    if (Math.abs(currentScrollTop - targetScrollTop) <= 1) {
      latestStateRef.current.scrollTop = currentScrollTop;
      return undefined;
    }

    // Aplicar el scroll de forma síncrona evita el efecto rebote al reabrir la vista.
    const previousBehavior = node.style.scrollBehavior;
    node.style.scrollBehavior = "auto";
    node.scrollTop = targetScrollTop;
    node.style.scrollBehavior = previousBehavior;
    latestStateRef.current.scrollTop = node.scrollTop ?? targetScrollTop;

    return undefined;
  }, [initialScrollTop, isSearchActive]);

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
          originalTrendId: topEntry.id,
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
        // mismo texto para reutilizar el estilo del contador original, salvo en
        // "Para ti" donde solo debe mostrarse el conteo de menciones.
        const shouldIncludeSinceLabel = activeTab !== "para-ti";
        const activityLabelParts = [];
        if (shouldIncludeSinceLabel && firstSeenLabel) {
          activityLabelParts.push(firstSeenLabel);
        }
        if (trend.activity) {
          activityLabelParts.push(trend.activity);
        }
        const activityLabel = activityLabelParts.join(" · ");

        return {
          ...trend,
          voiceProfiles,
          firstSeenLabel,
          activityLabel,
          detailTrendId: trend.originalTrendId ?? trend.id,
        };
      });
    },
    [entriesToDisplay, activeTab]
  );

  const handleProfileOpen = useCallback(
    (profileData) => {
      if (typeof onOpenProfile !== "function" || !profileData) {
        return;
      }

      const snapshot = rememberExploreState();
      onOpenProfile(profileData, {
        originView: "explore",
        originSection: "Explorar",
        stateSnapshot: snapshot,
      });
    },
    [onOpenProfile, rememberExploreState]
  );

  const handleNavigate = (label) => {
    if (label === "Perfil") {
      // Forzamos siempre el perfil autenticado para que la barra lateral no
      // abra cuentas ajenas cuando se usa desde Explorar.
      const currentProfile = getProfileByHandle(CURRENT_PROFILE_HANDLE);
      handleProfileOpen(currentProfile ?? {
        handle: CURRENT_PROFILE_HANDLE,
        displayName: "Redacción 24/7",
        initials: "TU",
      });
      return;
    }

    onNavigateSection?.(label);
  };

  const handleLogout = () => {
    onLogout?.();
  };

  const handleAddNews = () => {
    const snapshot = rememberExploreState();
    const requestOptions = {
      originView: "explore",
      originSection: "Explorar",
      stateSnapshot: snapshot,
    };

    if (isSearchActive) {
      requestOptions.searchQuery = submittedQuery;
    }

    onRequestAddNews?.(requestOptions);
  };

  // Construimos las entradas del menú contextual combinando los atajos
  // dinámicos con perfiles destacados. El término introducido se inserta en las
  // plantillas para que cada opción parezca personalizada.
  const suggestionEntries = useMemo(() => {
    const normalizedQuery = searchInputValue.trim();
    const fallbackLabel = normalizedQuery || "tu búsqueda";

    const actionEntries = searchSuggestionQuickActions.map((action) => {
      const displayLabel = action.labelTemplate.replace(
        /\{query\}/g,
        fallbackLabel
      );
      const queryValue = action.queryTemplate.replace(
        /\{query\}/g,
        normalizedQuery
      );

      return {
        ...action,
        type: "action",
        displayLabel,
        queryValue,
      };
    });

    const profileEntries = searchSuggestionProfiles.map((profile) => ({
      ...profile,
      type: "profile",
      queryValue: profile.handle,
    }));

    return [...actionEntries, ...profileEntries];
  }, [searchInputValue]);

  // Reseteamos la sugerencia resaltada cada vez que cambia el texto, evitando
  // que quede anclada a una posición incoherente respecto a la nueva lista.
  useEffect(() => {
    setHighlightedSuggestionIndex(0);
  }, [searchInputValue]);

  // Encapsulamos la lógica de abrir la vista de resultados para reutilizarla
  // desde el envío del formulario y la selección de cualquier sugerencia.
  const openSearchWithQuery = (query) => {
    // Guardamos la posición actual antes de ocultar el listado principal.
    rememberExploreState();
    const effectiveQuery = (query ?? searchInputValue).trim();
    setSearchInputValue(query ?? searchInputValue);
    setSubmittedQuery(effectiveQuery);
    setSearchActive(true);
  };

  // Activa la vista de resultados guardando el término introducido.
  const handleSearchSubmit = (event) => {
    event?.preventDefault?.();
    openSearchWithQuery(searchInputValue);
  };

  // Abre los resultados cuando otra vista envía una búsqueda hacia Explorar.
  useEffect(() => {
    if (pendingSearchQuery == null) {
      return;
    }

    rememberExploreState();
    const normalizedQuery = pendingSearchQuery.trim();
    setSearchInputValue(pendingSearchQuery);
    setSubmittedQuery(normalizedQuery);
    setSearchActive(true);
    onPendingSearchHandled?.();
  }, [
    pendingSearchQuery,
    rememberExploreState,
    onPendingSearchHandled,
  ]);

  // Marca que el campo ha recibido foco y cancela cualquier temporizador que
  // intentara ocultar el panel de sugerencias.
  const handleSearchFocus = () => {
    if (blurTimeoutRef.current) {
      clearTimeout(blurTimeoutRef.current);
      blurTimeoutRef.current = null;
    }
    setSearchFocused(true);
  };

  // Demora el cierre del menú contextual para que se puedan seleccionar
  // elementos con el ratón sin que el blur lo oculte de inmediato.
  const handleSearchBlur = () => {
    blurTimeoutRef.current = setTimeout(() => {
      setSearchFocused(false);
    }, 120);
  };

  // Gestiona la navegación con teclado dentro del listado de sugerencias.
  const handleSearchKeyDown = (event) => {
    if (suggestionEntries.length === 0) {
      return;
    }

    if (event.key === "ArrowDown") {
      event.preventDefault();
      setHighlightedSuggestionIndex((current) =>
        current + 1 < suggestionEntries.length ? current + 1 : 0
      );
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setHighlightedSuggestionIndex((current) =>
        current - 1 >= 0 ? current - 1 : suggestionEntries.length - 1
      );
    } else if (event.key === "Enter") {
      event.preventDefault();
      const highlighted = suggestionEntries[highlightedSuggestionIndex];
      openSearchWithQuery(highlighted?.queryValue ?? searchInputValue);
    }
  };

  // Selecciona cualquier sugerencia elegida con clic, evitando que el blur
  // cierre el panel antes de tiempo.
  const handleSuggestionClick = (suggestion) => {
    openSearchWithQuery(suggestion.queryValue ?? searchInputValue);
  };

  const handleSelectTab = useCallback(
    (tabId) => {
      setActiveTab(tabId);
      rememberExploreState({ activeTab: tabId });
    },
    [rememberExploreState]
  );

  // Restaura la vista principal de explorar y limpia el campo de búsqueda.
  const handleCloseSearch = () => {
    setSearchActive(false);
    setSearchInputValue("");
    setSubmittedQuery("");
    setSearchFocused(false);
    onExitSearch?.();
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
        onOpenProfile={handleProfileOpen}
      />
    );
  }

  return (
    <div className={`${layoutStyles.page} ${styles.explorePage}`}>
      <div className={`${layoutStyles.layout} ${styles.exploreLayout}`}>
        <NavigationSidebar
          className={layoutStyles.sidebarRail}
          activeSection={activeSection}
          // Evitamos marcar el botón de perfil salvo que la vista corresponda
          // al perfil propio abierto desde esta interfaz.
          isProfileNavActive={isProfileNavActive}
          onNavigate={handleNavigate}
          onAddNews={handleAddNews}
          onLogout={handleLogout}
        />

        <div
          ref={contentRegionRef}
          className={`${layoutStyles.contentRegion} ${styles.contentArea}`.trim()}
        >
          <ThreeColumnLayout
            scrollContainerRef={contentRegionRef}
            asideClassName={styles.rightRail}
            asideProps={{ "aria-label": "Comunidad" }}
            main={
              <section className={styles.exploreFeed} aria-label="Descubrimiento">
                <div className={styles.scrollArea} ref={scrollAreaRef}>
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
                          onFocus={handleSearchFocus}
                          onBlur={handleSearchBlur}
                          onKeyDown={handleSearchKeyDown}
                        />
                      </label>
                      {isSearchFocused && suggestionEntries.length > 0 ? (
                        <div className={styles.searchSuggestions} role="listbox">
                          <ul>
                            {suggestionEntries.map((suggestion, index) => {
                              const isHighlighted = index === highlightedSuggestionIndex;
                              return (
                                <li key={suggestion.id}>
                                  <button
                                    type="button"
                                    role="option"
                                    className={`${styles.suggestionItem} ${
                                      isHighlighted ? styles.suggestionItemActive : ""
                                    }`.trim()}
                                    aria-selected={isHighlighted}
                                    onMouseDown={(event) => event.preventDefault()}
                                    onClick={() => handleSuggestionClick(suggestion)}
                                  >
                                    {suggestion.type === "profile" ? (
                                      <span className={styles.suggestionAvatar}>
                                        {getInitials(suggestion.name)}
                                      </span>
                                    ) : (
                                      <i
                                        className={`fa-solid ${suggestion.icon}`}
                                        aria-hidden="true"
                                      ></i>
                                    )}
                                    <span className={styles.suggestionContent}>
                                      {suggestion.type === "profile" ? (
                                        <>
                                          <span className={styles.suggestionTitle}>
                                            {suggestion.name}
                                          </span>
                                          <span className={styles.suggestionSubtitle}>
                                            {suggestion.handle}
                                          </span>
                                          <span className={styles.suggestionMeta}>
                                            {suggestion.role}
                                          </span>
                                        </>
                                      ) : (
                                        <>
                                          <span className={styles.suggestionTitle}>
                                            {suggestion.displayLabel}
                                          </span>
                                          <span className={styles.suggestionMeta}>
                                            Explora resultados relacionados
                                          </span>
                                        </>
                                      )}
                                    </span>
                                  </button>
                                </li>
                              );
                            })}
                          </ul>
                        </div>
                      ) : null}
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
                            onClick={() => handleSelectTab(tab.id)}
                          >
                            {tab.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className={styles.timelineWrapper}>
                    <section
                      className={styles.timelineSection}
                      role="tabpanel"
                      aria-live="polite"
                    >
                      {entriesToDisplay.length > 0 ? (
                        <ul className={styles.timelineList}>
                          {entriesToDisplay.map((entry) => (
                            <li key={entry.id} className={styles.timelineItem}>
                              <article className={styles.timelineCard}>
                                <header className={styles.timelineHeader}>
                                  <div className={styles.timelineIdentity}>
                                    <button
                                      type="button"
                                      className={styles.timelineAvatar}
                                      onClick={() => handleProfileOpen(entry)}
                                      aria-label={`Abrir perfil de ${entry.displayName}`}
                                    >
                                      {entry.initials}
                                    </button>
                                    <div className={styles.timelineMeta}>
                                      <button
                                        type="button"
                                        className={styles.timelineName}
                                        onClick={() => handleProfileOpen(entry)}
                                      >
                                        {entry.displayName}
                                      </button>
                                      <span className={styles.timelineHandle}>{entry.handle}</span>
                                    </div>
                                  </div>
                                  <button
                                    type="button"
                                    className={styles.timelineFollow}
                                    onClick={() => handleToggleFollow(entry.id)}
                                    aria-pressed={entry.isFollowing}
                                  >
                                    {entry.isFollowing ? "Siguiendo" : "Seguir"}
                                  </button>
                                </header>
                                <div className={styles.timelineBody}>
                                  <h3 className={styles.timelineTitle}>{entry.title}</h3>
                                  <p className={styles.timelineSummary}>{entry.summary}</p>
                                  {entry.media ? (
                                    <figure className={styles.timelineMedia}>
                                      <img
                                        src={entry.media.src}
                                        alt={entry.media.alt ?? ""}
                                        loading="lazy"
                                      />
                                    </figure>
                                  ) : null}
                                </div>
                                <footer className={styles.timelineFooter}>
                                  <span className={styles.timelineCategory}>{entry.category}</span>
                                  <span className={styles.timelineMetrics}>{entry.metrics}</span>
                                  <button
                                    type="button"
                                    className={styles.timelineOpen}
                                    onClick={() => handleOpenEntry(entry)}
                                  >
                                    Ver historia
                                  </button>
                                </footer>
                              </article>
                            </li>
                          ))}
                        </ul>
                      ) : (
                        <div className={styles.emptyState} role="status">
                          <i className="fa-regular fa-face-smile"></i>
                          <p>No hay contenido disponible en esta sección por ahora.</p>
                        </div>
                      )}
                    </section>

                    <section className={styles.trendSection} aria-label="Tendencias destacadas">
                      <header className={styles.trendHeader}>
                        <h2 className={styles.trendTitle}>Tendencias del vecindario</h2>
                        <button
                          type="button"
                          className={styles.trendSeeMore}
                          onClick={() => handleNavigate("Explorar")}
                        >
                          Ver todas
                        </button>
                      </header>
                      <ul className={styles.trendList}>
                        {activeTrends.map((trend) => {
                          const voiceProfiles = exploreVoiceProfiles[trend.id] ?? [];
                          const hasVoiceProfiles = voiceProfiles.length > 0;
                          const voiceNames = voiceProfiles.map((profile) => profile.name);
                          const voiceGroupProps =
                            voiceNames.length > 0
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
                                onClick={() => {
                                  const targetTrendId = trend.detailTrendId ?? trend.id;
                                  const stateSnapshot = rememberExploreState();
                                  onOpenTrend?.(targetTrendId, stateSnapshot);
                                }}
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
                                                  "linear-gradient(135deg, #2563eb, #2563eb)",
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
                                        <div className={styles.trendActivity}>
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
              </section>
            }
            aside={
              <FeaturedSourcesPanel
                title="Fuentes destacadas"
                titleId="explore-featured-sources-title"
                items={communityVoices.map((voice) => ({
                  id: voice.id,
                  displayName: voice.name,
                  handle: voice.handle,
                  initials: getInitials(voice.name),
                  description: voice.bio,
                  avatarColor: voice.accent,
                }))}
                headerActionLabel="Ver todas las recomendaciones"
                onItemClick={(item) =>
                  handleProfileOpen({
                    displayName: item.displayName,
                    handle: item.handle,
                    initials: item.initials,
                  })
                }
              />
            }
          />
        </div>

      </div>
    </div>
  );
}
