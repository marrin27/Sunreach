import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import layoutStyles from "../../shared/styles/AppLayout.module.css";
import threeColumnStyles from "../../shared/styles/ThreeColumnLayout.module.css";
import styles from "./Explore.module.css";
import { NavigationSidebar } from "../../components/NavigationSidebar";
import { SearchSuggestionsForm } from "../../components/SearchSuggestionsForm";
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
  pendingSearchRequest = null,
  onConsumeSearchRequest,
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
  // Conserva la última pestaña y posición del scroll para informar a la aplicación
  // principal incluso si el componente se desmonta por navegar a otra vista.
  const latestStateRef = useRef({
    activeTab: initialActiveTab,
    scrollTop: initialScrollTop,
  });
  // Referencia al contenedor con scroll para poder guardar y restaurar la
  // posición cuando se abandona la vista hacia un detalle y se regresa después.
  const scrollContainerRef = useRef(null);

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
    const node = scrollContainerRef.current;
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

  // Permite compartir con la aplicación el punto exacto del listado para que
  // pueda restaurarse al regresar desde un detalle o desde otra sección.
  const rememberExploreState = useCallback(
    (overrides = {}) => {
      const node = scrollContainerRef.current;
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

    const node = scrollContainerRef.current;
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
        // mismo texto para reutilizar el estilo del contador original.
        const activityLabelParts = [firstSeenLabel, trend.activity].filter(Boolean);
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
    [entriesToDisplay]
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
    onRequestAddNews?.();
  };

  // Encapsulamos la lógica de abrir la vista de resultados para reutilizarla
  // desde el envío del formulario y la selección de cualquier sugerencia.
  const openSearchWithQuery = useCallback(
    (query) => {
      // Guardamos la posición actual antes de ocultar el listado principal.
      rememberExploreState();
      const effectiveQuery = (query ?? searchInputValue).trim();
      setSearchInputValue(query ?? searchInputValue);
      setSubmittedQuery(effectiveQuery);
      setSearchActive(true);
    },
    [rememberExploreState, searchInputValue]
  );

  // Activa la vista de resultados guardando el término introducido.
  // Permite reenviar búsquedas tanto desde el formulario como desde
  // cualquier sugerencia seleccionada en el componente reutilizable.
  const handleSearchSubmit = useCallback(
    (payload) => {
      if (typeof payload === "string") {
        openSearchWithQuery(payload);
        return;
      }

      payload?.preventDefault?.();
      openSearchWithQuery(searchInputValue);
    },
    [openSearchWithQuery, searchInputValue]
  );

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
  };

  useEffect(() => {
    if (!pendingSearchRequest) {
      return;
    }

    openSearchWithQuery(pendingSearchRequest.query ?? "");
    onConsumeSearchRequest?.();
  }, [pendingSearchRequest, onConsumeSearchRequest, openSearchWithQuery]);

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
          ref={scrollContainerRef}
          className={`${layoutStyles.contentRegion} ${threeColumnStyles.threeColumnLayout} ${styles.contentArea}`.trim()}
        >
          <div className={threeColumnStyles.threeColumnMain}>
            <section className={styles.exploreFeed} aria-label="Descubrimiento">
              <div className={styles.scrollArea}>
                <div className={styles.stickyRegion}>
                  {/* Reutilizamos el formulario compartido para mantener atajos y sugerencias en Explorar. */}
                  <SearchSuggestionsForm
                    className={styles.searchRow}
                    value={searchInputValue}
                    onValueChange={setSearchInputValue}
                    onSubmit={handleSearchSubmit}
                    onSelectSuggestion={(query) => handleSearchSubmit(query)}
                    suggestionActions={searchSuggestionQuickActions}
                    suggestionProfiles={searchSuggestionProfiles}
                    placeholder="Buscar noticias"
                    ariaLabel="Buscar noticias"
                    leadingSlot={
                      <button
                        type="button"
                        className={styles.filterButton}
                        aria-label="Abrir filtros de exploración"
                      >
                        <i className="fa-solid fa-sliders" aria-hidden="true"></i>
                      </button>
                    }
                  />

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
                                  onClick={() => {
                                    // Guardamos la posición actual y usamos el identificador
                                    // real de la tendencia antes de navegar al detalle.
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
                    <button
                      type="button"
                      className={styles.voiceProfileButton}
                      onClick={() =>
                        handleProfileOpen({
                          displayName: voice.name,
                          handle: voice.handle,
                          initials: getInitials(voice.name),
                        })
                      }
                      aria-label={`Abrir perfil de ${voice.name}`}
                    >
                      <span
                        className={styles.voiceAvatar}
                        aria-hidden="true"
                        style={{ "--voice-accent": voice.accent }}
                      >
                        {getInitials(voice.name)}
                      </span>
                      <div className={styles.voiceInfo}>
                        <span className={styles.voiceName}>{voice.name}</span>
                        <span className={styles.voiceHandle}>{voice.handle}</span>
                        <p className={styles.voiceBio}>{voice.bio}</p>
                      </div>
                    </button>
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
