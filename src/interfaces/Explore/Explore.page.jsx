import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import layoutStyles from "../../shared/styles/AppLayout.module.css";
import threeColumnStyles from "../../shared/styles/ThreeColumnLayout.module.css";
import styles from "./Explore.module.css";
import { NavigationSidebar } from "../../components/NavigationSidebar";
import FeaturedSourcesPanel from "../../components/FeaturedSourcesPanel";
import { TabsNav } from "../../components/TabsNav";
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
import { LIMITS } from "../../shared/config/constants";
import useParallelAsideScroll from "../../shared/utils/useParallelAsideScroll";
import { useScrollRestore } from "../../shared/hooks/useScrollRestore";
import useProfileNavigation from "../../shared/hooks/useProfileNavigation";
import useRememberState from "../../shared/hooks/useRememberState";
import useQueryHydration from "../../shared/hooks/useQueryHydration";
import useViewNavigationActions from "../../shared/hooks/useViewNavigationActions";
import usePersistOnUnmount from "../../shared/hooks/usePersistOnUnmount";
import { useAppShell } from "../../shared/contexts/AppShellContext";
import {
  useViewStateScope,
  ViewStateScopeProvider,
} from "../../shared/contexts/ViewStateScopeContext";
import { ExploreSearchProvider } from "../../shared/contexts/ExploreSearchContext";

const COMMAND_TOKEN_REGEX = /(\\[^\s]+)/g;

const buildSearchSegments = (value = "") =>
  value
    .split(COMMAND_TOKEN_REGEX)
    .filter(Boolean)
    .map((segment) => ({
      text: segment,
      isCommand: segment.startsWith("\\"),
    }));

export default function ExplorePage({
  onOpenTrend,
  initialActiveTab,
  initialScrollTop,
  initialSearchState,
  onRememberState,
  onRememberSearchState,
}) {
  const viewStateScope = useViewStateScope();
  const resolvedInitialActiveTab =
    initialActiveTab ?? viewStateScope?.initialActiveTab ?? "para-ti";
  const resolvedInitialScrollTop =
    initialScrollTop ?? viewStateScope?.initialScrollTop ?? 0;
  const resolvedInitialSearchState =
    initialSearchState ?? viewStateScope?.initialSearchState ?? null;
  const resolvedRememberState =
    onRememberState ?? viewStateScope?.onRememberState;
  const resolvedRememberSearchState =
    onRememberSearchState ?? viewStateScope?.onRememberSearchState;
  const {
    activeSection,
    onNavigateSection,
    onLogout,
    onRequestAddNews,
    onOpenProfile,
    pendingSearchQuery,
    pendingSearchInput,
    onPendingSearchHandled,
    onPendingSearchInputHandled,
    onExitExploreSearch,
  } = useAppShell();
  // La vista arranca en la pestaña indicada desde la navegación principal para
  // recuperar el contexto previo cuando se regresa desde un detalle.
  const [activeTab, setActiveTab] = useState(resolvedInitialActiveTab);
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
  const latestStateRef = useRef({
    activeTab: resolvedInitialActiveTab,
    scrollTop: resolvedInitialScrollTop,
  });
  const { hydrateOncePerEntity } = useQueryHydration({
    entityId: activeSection || "explore",
    restoredQuery: resolvedInitialActiveTab,
  });
  // Referencia al contenedor con scroll para poder guardar y restaurar la
  // posición cuando se abandona la vista hacia un detalle y se regresa después.
  const scrollContainerRef = useRef(null);
  const asideRef = useRef(null);
  const { rememberState: rememberExploreHook, didRememberRef } = useScrollRestore({
    scrollContainerRef,
    initialScrollTop: resolvedInitialScrollTop,
    isDetailOpen: isSearchActive,
  });
  const searchSegments = useMemo(
    () => buildSearchSegments(searchInputValue),
    [searchInputValue]
  );
  const hasCommandTokens = searchSegments.some((segment) => segment.isCommand);

  useParallelAsideScroll({ asideRef, scrollContainerRef });

  // Sincronizamos la pestaña activa si la vista recibe un estado recordado.
  useEffect(() => {
    hydrateOncePerEntity(() => {
      setActiveTab(resolvedInitialActiveTab);
      latestStateRef.current.activeTab = resolvedInitialActiveTab;
    });
  }, [hydrateOncePerEntity, resolvedInitialActiveTab]);

  // Alineamos el registro del scroll cada vez que cambia la pestaña en ejecución.
  useEffect(() => {
    latestStateRef.current.activeTab = activeTab;
  }, [activeTab]);

  // `useScrollRestore` observes scroll and restores it; no manual listener needed here.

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
  const { remember: rememberExploreState } = useRememberState({
    rememberState: rememberExploreHook,
    didRememberRef,
    onRememberState: resolvedRememberState,
    getBasePayload: () => ({
      activeTab,
    }),
  });

  // Guardamos el último estado visible justo antes de desmontar la vista.
  usePersistOnUnmount({
    didRememberRef,
    persist: rememberExploreState,
  });

  // initialScrollTop and search state handling delegated to hook (`isDetailOpen`).

  // Cuando la vista vuelve a mostrarse aseguramos que el scroll regrese a la
  // posición recordada sin animaciones, evitando saltos perceptibles.
  // Scroll restoration and observe handled by `useScrollRestore`.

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
    const cappedEntries = baseEntries.slice(0, LIMITS.trendItemsMax);
    if (cappedEntries.length > 0) {
      return cappedEntries;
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
        };
      })
      .filter(Boolean)
      .slice(0, LIMITS.trendItemsMax);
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

  const handleProfileOpen = useProfileNavigation({
    onOpenProfile,
    rememberState: rememberExploreState,
    originView: "explore",
    originSection: "Explorar",
    markRememberedRef: didRememberRef,
  });

  const {
    handleNavigate: handleBaseNavigate,
    handleAddNews,
    handleLogout,
  } = useViewNavigationActions({
    rememberState: rememberExploreState,
    didRememberRef,
    onNavigateSection,
    onRequestAddNews,
    onLogout,
    originView: "explore",
    originSection: "Explorar",
    markRememberOnLogout: false,
    getAddNewsPayload: () => ({
      ...(isSearchActive ? { searchQuery: submittedQuery } : {}),
    }),
  });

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

    handleBaseNavigate(label);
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

  useEffect(() => {
    if (pendingSearchInput == null) {
      return;
    }

    setSearchActive(false);
    setSearchInputValue(pendingSearchInput);
    setSubmittedQuery("");
    onPendingSearchInputHandled?.();
  }, [pendingSearchInput, onPendingSearchInputHandled]);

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
    onExitExploreSearch?.();
  };

  if (isSearchActive) {
    return (
      <ExploreSearchProvider
        value={{
          searchValue: searchInputValue,
          submittedQuery,
          onSearchValueChange: setSearchInputValue,
          onSubmitSearch: handleSearchSubmit,
          onBack: handleCloseSearch,
        }}
      >
        <ViewStateScopeProvider
          value={{
            initialActiveTab: resolvedInitialSearchState?.activeTab,
            initialScrollTop: resolvedInitialSearchState?.scrollTop,
            initialSelectedPostId: resolvedInitialSearchState?.selectedPostId,
            initialSearchQuery: resolvedInitialSearchState?.searchQuery,
            onRememberState: resolvedRememberSearchState,
          }}
        >
          <SearchResultsView />
        </ViewStateScopeProvider>
      </ExploreSearchProvider>
    );
  }

  return (
    <div className={`${layoutStyles.page} ${styles.explorePage}`}>
      <div className={`${layoutStyles.layout} ${styles.exploreLayout}`}>
        <NavigationSidebar
          className={layoutStyles.sidebarRail}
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
                  {/*
                   * Mantiene fijados el buscador y la navegación por pestañas dentro
                   * del contenedor de scroll principal, reutilizando el patrón del
                   * perfil sin introducir cabeceras adicionales.
                   */}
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
                      <div className={styles.searchField}>
                        {hasCommandTokens ? (
                          <span
                            className={styles.searchValueOverlay}
                            aria-hidden="true"
                          >
                            {searchSegments.map((segment, index) => (
                              <span
                                key={`${segment.text}-${index}`}
                                className={
                                  segment.isCommand ? styles.searchCommandToken : undefined
                                }
                              >
                                {segment.text}
                              </span>
                            ))}
                          </span>
                        ) : null}
                        <input
                          type="search"
                          placeholder="Buscar noticias"
                          aria-label="Buscar noticias"
                          value={searchInputValue}
                          maxLength={LIMITS.searchMaxLength}
                          onChange={(event) => setSearchInputValue(event.target.value)}
                          onFocus={handleSearchFocus}
                          onBlur={handleSearchBlur}
                          onKeyDown={handleSearchKeyDown}
                          className={`${styles.searchInput} ${
                            hasCommandTokens ? styles.searchInputCommandMode : ""
                          }`.trim()}
                        />
                      </div>
                    </label>
                    {isSearchFocused && suggestionEntries.length > 0 ? (
                      <div className={styles.searchSuggestions} role="listbox">
                        <ul>
                          {suggestionEntries.map((suggestion, index) => {
                            const isHighlighted =
                              index === highlightedSuggestionIndex;
                            return (
                              <li key={suggestion.id}>
                                <button
                                  type="button"
                                  role="option"
                                  className={`${styles.suggestionItem} ${
                                    isHighlighted
                                      ? styles.suggestionItemActive
                                      : ""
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

                  <TabsNav
                    ariaLabel="Secciones de exploración"
                    variant="menu-line"
                    tabs={exploreTabs}
                    activeTab={activeTab}
                    onTabChange={(tabId) => handleSelectTab(tabId)}
                  />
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
                                                    "linear-gradient(135deg, #2563eb, #2563eb)", // Azul corporativo unificado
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
            ref={asideRef}
            className={`${threeColumnStyles.threeColumnAside} ${styles.rightRail}`.trim()}
            aria-label="foro"
          >
            <div
              className={threeColumnStyles.threeColumnAsideInner}
              data-aside-inner
            >
              {/* El aside emplea el nuevo panel de fuentes destacadas para unificar diseño. */}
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
                onItemClick={(item) => {
                  const resolvedProfile = getProfileByHandle(item.handle, item);
                  handleProfileOpen(resolvedProfile ?? item);
                }}
              />
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
