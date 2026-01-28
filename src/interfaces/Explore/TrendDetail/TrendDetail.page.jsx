import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import layoutStyles from "../../../shared/styles/AppLayout.module.css";
import threeColumnStyles from "../../../shared/styles/ThreeColumnLayout.module.css";
import styles from "./TrendDetail.module.css";
import { NavigationSidebar } from "../../../components/NavigationSidebar";
import FeaturedSourcesPanel from "../../../components/FeaturedSourcesPanel";
import { TabsNav } from "../../../components/TabsNav";
import { PostList } from "../../../components/PostList";
import { PostDetailPanel } from "../../../components/PostDetailPanel";
import IconButton from "../../../components/IconButton";
import {
  communityVoices,
  exploreTimelines,
  exploreVoiceProfiles,
} from "../../../shared/data/explore";
import {
  buildTrendDetailNarrative,
  buildTrendPosts,
  findTrendById,
  getInitials,
  getTrendSinceLabel,
} from "../../../shared/utils/trends";
import {
  CURRENT_PROFILE_HANDLE,
  getProfileByHandle,
} from "../../../shared/data/profiles";
import { LIMITS } from "../../../shared/config/constants";
import useParallelAsideScroll from "../../../shared/utils/useParallelAsideScroll";

// Tabs disponibles en la conversación del detalle de tendencia. Se mantienen en una
// constante reutilizable para reflejar la misma estructura que los resultados de búsqueda.
const conversationTabs = [
  { id: "top", label: "Top" },
  { id: "recientes", label: "Recientes" },
];

/**
 * Interfaz dedicada a mostrar el detalle de una tendencia concreta imitando el
 * diseño de la captura proporcionada. La columna principal cambia su estructura
 * mientras que las columnas laterales conservan el contenido original.
 *
 * Ahora que la vista vive dentro de la interfaz de explorar, la navegación
 * mantiene todo el contexto editorial sin mezclarse con la portada de Inicio.
 */
export default function TrendDetailPage({
  activeSection,
  trendId,
  onNavigateSection,
  onLogout,
  onRequestAddNews,
  onCloseTrend,
  initialSelectedPostId = null,
  initialScrollTop = 0,
  onRememberState,
  onOpenProfile,
  isProfileNavActive = false,
}) {
  // Estado interno para alternar entre las pestañas "Top" y "Recientes".
  const [activeConversationTab, setActiveConversationTab] = useState("top");
  // Identificador de la publicación seleccionada para mostrarla con comentarios.
  const [selectedPostId, setSelectedPostId] = useState(initialSelectedPostId);
  const [detailConversationMode, setDetailConversationMode] = useState("comentarios");
  // Referencia al compositor en línea del detalle para poder focalizarlo.
  const inlineComposerRef = useRef(null);
  const contentRegionRef = useRef(null);
  const asideRef = useRef(null);
  // Seguimiento de la visibilidad del compositor para replicar el botón "Comentar".
  const [isInlineComposerVisible, setInlineComposerVisible] = useState(true);
  // Contenedor desplazable cuya posición debemos recordar al abandonar el detalle.
  const scrollAreaRef = useRef(null);
  const latestScrollTopRef = useRef(initialScrollTop);
  const pendingInitialScrollTopRef = useRef(initialScrollTop ?? 0);
  const didRestoreScrollRef = useRef(false);
  const didRememberRef = useRef(false);

  useParallelAsideScroll({ asideRef, scrollContainerRef: contentRegionRef });
  const didHydrateSelectionRef = useRef(false);
  const lastTrendIdRef = useRef(null);

  const trendContext = useMemo(
    () => findTrendById(exploreTimelines, trendId),
    [trendId]
  );

  const resolvedTrend = useMemo(() => {
    if (!trendContext) {
      return null;
    }

    const voiceProfiles = (trendContext.trend.voices ?? [])
      .map((id) => exploreVoiceProfiles[id])
      .filter(Boolean);

    return {
      ...trendContext.trend,
      voiceProfiles,
    };
  }, [trendContext]);

  const sinceLabel = getTrendSinceLabel(trendContext?.trend, trendContext?.index ?? 0);
  const activityLabelParts = [sinceLabel, trendContext?.trend.activity].filter(Boolean);
  const activityLabel = activityLabelParts.join(" · ");
  const detailNarrative = buildTrendDetailNarrative(resolvedTrend);
  const trendPosts = useMemo(
    () => buildTrendPosts(resolvedTrend).slice(0, LIMITS.trendDetailMaxPosts),
    [resolvedTrend]
  );

  // Reiniciamos el estado de pestañas y selección al cambiar de tendencia.
  useEffect(() => {
    if (lastTrendIdRef.current !== trendId) {
      lastTrendIdRef.current = trendId;
      didHydrateSelectionRef.current = true;
      didRestoreScrollRef.current = false;
      pendingInitialScrollTopRef.current = Number.isFinite(initialScrollTop)
        ? initialScrollTop
        : 0;
      setActiveConversationTab("top");
      setSelectedPostId(initialSelectedPostId ?? null);
      setInlineComposerVisible(true);
      return;
    }

    if (didHydrateSelectionRef.current) {
      return;
    }

    if (initialSelectedPostId == null) {
      return;
    }

    setSelectedPostId((current) => (current == null ? initialSelectedPostId : current));
    didHydrateSelectionRef.current = true;
  }, [initialScrollTop, initialSelectedPostId, trendId]);

  // Ordenamos las publicaciones en función de la pestaña activa.
  const orderedPosts = useMemo(() => {
    if (activeConversationTab === "recientes") {
      return [...trendPosts].reverse();
    }

    return trendPosts;
  }, [trendPosts, activeConversationTab]);

  // Recuperamos la publicación seleccionada para mostrarla con los comentarios expandidos.
  const selectedPost = useMemo(
    () => trendPosts.find((post) => post.id === selectedPostId) ?? null,
    [trendPosts, selectedPostId]
  );

  useEffect(() => {
    if (didRestoreScrollRef.current) {
      return;
    }

    const nextScrollTop = Number.isFinite(initialScrollTop) ? initialScrollTop : 0;
    pendingInitialScrollTopRef.current = nextScrollTop;
  }, [initialScrollTop]);

  // Construye un snapshot reutilizable con la posición actual del listado.
  const rememberTrendState = useCallback(
    (overrides = {}) => {
      const node = scrollAreaRef.current;
      const currentScrollTop = node?.scrollTop ?? latestScrollTopRef.current ?? 0;
      const snapshot = {
        scrollTop: currentScrollTop,
        selectedPostId,
        ...overrides,
      };

      latestScrollTopRef.current = currentScrollTop;
      pendingInitialScrollTopRef.current = currentScrollTop;
      onRememberState?.(snapshot);
      return snapshot;
    },
    [onRememberState, selectedPostId]
  );

  // Guarda la posición actual cuando el detalle se desmonta.
  useEffect(() => {
    return () => {
      if (didRememberRef.current) {
        return;
      }

      rememberTrendState();
    };
  }, [rememberTrendState]);

  // Sincroniza el listener de scroll únicamente cuando la cronología está visible.
  useEffect(() => {
    if (selectedPost) {
      return undefined;
    }

    const node = scrollAreaRef.current;
    if (!node) {
      return undefined;
    }

    const handleScroll = () => {
      latestScrollTopRef.current = node.scrollTop;
    };

    node.addEventListener("scroll", handleScroll, { passive: true });
    const currentScrollTop = node.scrollTop ?? latestScrollTopRef.current ?? 0;
    latestScrollTopRef.current = currentScrollTop;
    pendingInitialScrollTopRef.current = currentScrollTop;

    return () => {
      node.removeEventListener("scroll", handleScroll);
    };
  }, [selectedPost]);

  // Restaura la posición recordada al volver a mostrar la cronología.
  useLayoutEffect(() => {
    if (selectedPost) {
      didRestoreScrollRef.current = false;
      return undefined;
    }

    const node = scrollAreaRef.current;
    if (!node) {
      return undefined;
    }

    if (didRestoreScrollRef.current) {
      return undefined;
    }

    const targetScrollTop = pendingInitialScrollTopRef.current ?? 0;
    const currentScrollTop = node.scrollTop ?? 0;

    if (Math.abs(currentScrollTop - targetScrollTop) <= 1) {
      latestScrollTopRef.current = currentScrollTop;
      didRestoreScrollRef.current = true;
      return undefined;
    }

    // Forzar la posición antes del repintado evita que el listado rebote al cerrar el detalle.
    const previousBehavior = node.style.scrollBehavior;
    node.style.scrollBehavior = "auto";
    node.scrollTop = targetScrollTop;
    node.style.scrollBehavior = previousBehavior;
    latestScrollTopRef.current = node.scrollTop ?? targetScrollTop;
    didRestoreScrollRef.current = true;

    return undefined;
  }, [selectedPost, trendId]);

  const handleProfileOpen = useCallback(
    (profileData) => {
      if (typeof onOpenProfile !== "function" || !profileData) {
        return;
      }

      const snapshot = rememberTrendState();
      didRememberRef.current = true;
      onOpenProfile(profileData, {
        originView: `trend-${trendId}`,
        originSection: "Explorar",
        stateSnapshot: snapshot,
      });
    },
    [onOpenProfile, rememberTrendState, trendId]
  );

  const handleNavigate = (label) => {
    if (label === "Perfil") {
  const currentProfile = getProfileByHandle(CURRENT_PROFILE_HANDLE);
  handleProfileOpen(currentProfile);
  return;
}


    rememberTrendState();
    didRememberRef.current = true;
    onNavigateSection?.(label);
  };

  const handleLogout = () => {
    onLogout?.();
  };

  const handleAddNews = () => {
    const snapshot = rememberTrendState();
    didRememberRef.current = true;
    onRequestAddNews?.({
      originView: `trend-${trendId}`,
      originSection: "Explorar",
      stateSnapshot: snapshot,
      originTrendId: trendId,
    });
  };

  const handleBack = () => {
    rememberTrendState();
    didRememberRef.current = true;
    onCloseTrend?.();
  };

  // Abre la publicación seleccionada dentro del propio detalle de tendencia.
  const handleSelectPost = (post) => {
    rememberTrendState();
    setInlineComposerVisible(true);
    setSelectedPostId(post.id);
    setDetailConversationMode("comentarios");
  };

  const handleOpenDiscussionShortcut = (post) => {
    rememberTrendState();
    setInlineComposerVisible(true);
    setSelectedPostId(post.id);
    setDetailConversationMode("discursion");
  };

  const handleEditPost = (post) => {
    if (!post) {
      return;
    }
    const snapshot = rememberTrendState();
    didRememberRef.current = true;
    onRequestAddNews?.({
      originView: `trend-${trendId}`,
      originSection: "Explorar",
      stateSnapshot: snapshot,
      originTrendId: trendId,
      presetPost: post,
    });
  };

  // Vuelve al listado de publicaciones ocultando los comentarios.
  const handleClosePostDetail = () => {
    setInlineComposerVisible(true);
    setSelectedPostId(null);
    setDetailConversationMode("comentarios");
  };

  // Permite alternar entre la conversación principal y la vista por orden reciente.
  const handleChangeConversationTab = (tabId) => {
    setActiveConversationTab(tabId);
  };

  // Permite desplazar el foco hasta el compositor del detalle para responder.
  const handleFocusInlineComposer = () => {
    inlineComposerRef.current?.focus?.();
  };

  return (
    <div className={`${layoutStyles.page} ${styles.detailPage}`}>
      <div className={`${layoutStyles.layout} ${styles.detailLayout}`}>
        <NavigationSidebar
          className={layoutStyles.sidebarRail}
          activeSection={activeSection}
          // Solo se resalta el botón de perfil cuando se consulta el perfil propio.
          isProfileNavActive={isProfileNavActive}
          onNavigate={handleNavigate}
          onAddNews={handleAddNews}
          onLogout={handleLogout}
        />

        <div
          ref={contentRegionRef}
          className={`${layoutStyles.contentRegion} ${threeColumnStyles.threeColumnLayout} ${styles.contentArea}`.trim()}
        >
          <div className={threeColumnStyles.threeColumnMain}>
            {/*
             * Si no hay ninguna publicación abierta mostramos el relato completo de la
             * tendencia junto con el listado de aportes destacados.
             */}
            {!selectedPost ? (
              <section
                className={styles.detailMain}
                aria-label={
                  resolvedTrend
                    ? `Detalle ampliado de ${resolvedTrend.topic}`
                    : "Detalle de tendencia"
                }
              >
                <div className={styles.scrollArea} ref={scrollAreaRef}>
                  <header className={styles.detailHeader}>
                    <IconButton
                      className={styles.backButton}
                      icon="fa-solid fa-arrow-left"
                      label="Volver a explorar"
                      onClick={handleBack}
                    />
                    <div className={styles.headerContent}>
                      <h1 className={styles.detailTitle}>
                        {resolvedTrend ? resolvedTrend.topic : "Tendencia no encontrada"}
                      </h1>
                      {resolvedTrend ? (
                        <p className={styles.detailMeta}>{activityLabel}</p>
                      ) : null}
                    </div>
                  </header>

                  {resolvedTrend ? (
                    <div className={styles.detailBody}>
                      {detailNarrative.map((paragraph, index) => (
                        <p key={`${resolvedTrend.id}-paragraph-${index}`}>{paragraph}</p>
                      ))}
                    </div>
                  ) : (
                    <p className={styles.detailBodyFallback}>
                      No hemos encontrado información sobre la tendencia seleccionada.
                    </p>
                  )}

                  {trendPosts.length > 0 ? (
                    <section
                      className={styles.detailPosts}
                      aria-label="Publicaciones vinculadas a la tendencia"
                    >
                      <header className={styles.postsHeader}>
                        <h2 className={styles.postsTitle}>Conversación</h2>
                        {/* TabsNav replica el estilo de resultados para mantener la experiencia consistente. */}
                        <TabsNav
                          ariaLabel="Filtro de publicaciones de la tendencia"
                          className={styles.postsTabs}
                          tabs={conversationTabs}
                          activeTab={activeConversationTab}
                          onTabChange={(tabId) => handleChangeConversationTab(tabId)}
                        />
                      </header>

                      <div className={styles.postsBody}>
                        <PostList
                          posts={orderedPosts}
                          showEmptyState={false}
                          onSelect={handleSelectPost}
                          onOpenDiscussion={handleOpenDiscussionShortcut}
                          onEditPost={handleEditPost}
                          onOpenProfile={handleProfileOpen}
                        />
                      </div>
                    </section>
                  ) : null}
                </div>
              </section>
            ) : (
              <PostDetailPanel
                /*
                 * Cuando se abre una publicación sustituimos completamente la columna
                 * principal para replicar la experiencia de Inicio al leer un post.
                 */
                post={selectedPost}
                title="Noticia"
                onBack={handleClosePostDetail}
                backButtonAriaLabel="Volver a la conversación de la tendencia"
                showReplyButton={!isInlineComposerVisible}
                onReply={handleFocusInlineComposer}
                onEditPost={handleEditPost}
                onOpenProfile={handleProfileOpen}
                postComponentProps={{
                  onOpenReply: handleFocusInlineComposer,
                  inlineComposerRef,
                  onComposerVisibilityChange: setInlineComposerVisible,
                }}
                visibilityRootRef={contentRegionRef}
                initialConversationMode={detailConversationMode}
                autoFocusComposer={detailConversationMode === "discursion"}
              />
            )}
          </div>

          <aside
            ref={asideRef}
            className={`${threeColumnStyles.threeColumnAside} ${styles.rightRail}`.trim()}
            aria-label="Comunidad"
          >
            <div
              className={threeColumnStyles.threeColumnAsideInner}
              data-aside-inner
            >
              {/* Panel compartido de fuentes destacadas para toda la sección de Explorar. */}
              <FeaturedSourcesPanel
                title="Fuentes destacadas"
                titleId="trend-detail-featured-sources-title"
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
