import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import layoutStyles from "../../../shared/styles/AppLayout.module.css";
import threeColumnStyles from "../../../shared/styles/ThreeColumnLayout.module.css";
import styles from "./TrendDetail.module.css";
import { NavigationSidebar } from "../../../components/navigation/NavigationSidebar";
import FeaturedSourcesPanel from "../../../components/aside/FeaturedSourcesPanel";
import { TabsNav } from "../../../components/navigation/TabsNav";
import { FEED_ITEM_TYPE, FeedItemList, PostDetailPanel } from "../../../components/feeds";
import IconButton from "../../../components/ui/IconButton";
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
import { useScrollRestore } from "../../../shared/hooks/useScrollRestore";
import useProfileNavigation from "../../../shared/hooks/useProfileNavigation";
import useRememberState from "../../../shared/hooks/useRememberState";
import usePersistOnUnmount from "../../../shared/hooks/usePersistOnUnmount";
import useDetailSelection from "../../../shared/hooks/useDetailSelection";
import { usePostInteraction } from "../../../shared/contexts/PostInteractionContext";
import { useAppShell } from "../../../shared/contexts/AppShellContext";
import { SidebarActionsProvider } from "../../../shared/contexts/SidebarActionsContext";
import { PostProfileProvider } from "../../../shared/contexts/PostProfileContext";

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
  trendId,
  onCloseTrend,
  initialSelectedPostId = null,
  initialScrollTop = 0,
  onRememberState,
}) {
  const {
    onNavigateSection,
    onLogout,
    onRequestAddNews,
    onOpenProfile,
  } = useAppShell();
  // Estado interno para alternar entre las pestañas "Top" y "Recientes".
  const [activeConversationTab, setActiveConversationTab] = useState("top");
  // Identificador de la publicación seleccionada para mostrarla con comentarios.
  const {
    selectedId: selectedPostId,
    setSelectedId: setSelectedPostId,
    detailConversationMode,
    openDetail,
    openDiscussion,
    closeDetail,
  } = useDetailSelection({ initialSelectedId: initialSelectedPostId });
  const { registerInteractionHandlers } = usePostInteraction();
  // Referencia al compositor en línea del detalle para poder focalizarlo.
  const inlineComposerRef = useRef(null);
  const contentRegionRef = useRef(null);
  const asideRef = useRef(null);
  // Seguimiento de la visibilidad del compositor para replicar el botón "Comentar".
  const [isInlineComposerVisible, setInlineComposerVisible] = useState(true);
  // Contenedor desplazable cuya posición debemos recordar al abandonar el detalle.
  const scrollAreaRef = useRef(null);

  useParallelAsideScroll({ asideRef, scrollContainerRef: contentRegionRef });
  const didHydrateSelectionRef = useRef(false);
  const lastTrendIdRef = useRef(null);
  const didRestoreScrollRef = useRef(false);
  const pendingInitialScrollTopRef = useRef(0);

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

  // Recuperamos la publicación seleccionada para mostrarla con los comentarios expandidos.
  const trendPosts = useMemo(
    () => buildTrendPosts(resolvedTrend).slice(0, LIMITS.trendDetailMaxPosts),
    [resolvedTrend]
  );
  
  const selectedPost = useMemo(
    () => trendPosts.find((post) => post.id === selectedPostId) ?? null,
    [trendPosts, selectedPostId]
  );

  const { rememberState: rememberTrendHook, didRememberRef } = useScrollRestore({
    scrollContainerRef: scrollAreaRef,
    initialScrollTop,
    isDetailOpen: !!selectedPost,
  });

  const sinceLabel = getTrendSinceLabel(trendContext?.trend, trendContext?.index ?? 0);
  const activityLabelParts = [sinceLabel, trendContext?.trend.activity].filter(Boolean);
  const activityLabel = activityLabelParts.join(" · ");
  const detailNarrative = buildTrendDetailNarrative(resolvedTrend);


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
  }, [initialScrollTop, initialSelectedPostId, setSelectedPostId, trendId]);

  // Ordenamos las publicaciones en función de la pestaña activa.
  const orderedPosts = useMemo(() => {
    if (activeConversationTab === "recientes") {
      return [...trendPosts].reverse();
    }

    return trendPosts;
  }, [trendPosts, activeConversationTab]);


  // initialScrollTop handled by useScrollRestore

  // Construye un snapshot reutilizable con la posición actual del listado.
  const { remember: rememberTrendState } = useRememberState({
    rememberState: rememberTrendHook,
    didRememberRef,
    onRememberState,
    getBasePayload: () => ({
      selectedPostId,
    }),
  });

  // Guarda la posición actual cuando el detalle se desmonta.
  usePersistOnUnmount({
    didRememberRef,
    persist: rememberTrendState,
  });

  // useScrollRestore manages observing, restoring and persisting the scroll; no manual listeners required here.

  const handleProfileOpen = useProfileNavigation({
    onOpenProfile,
    rememberState: rememberTrendState,
    originView: `trend-${trendId}`,
    originSection: "Explorar",
    markRememberedRef: didRememberRef,
  });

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
  const handleSelectPost = useCallback((post, options = {}) => {
    rememberTrendState();
    setInlineComposerVisible(true);
    openDetail(post.id, options);
  }, [openDetail, rememberTrendState]);

  useEffect(() => {
    return registerInteractionHandlers({
      openPostDetail: (post, options = {}) => {
        if (!post?.id) return;
        handleSelectPost(post, options);
      },
    });
  }, [handleSelectPost, registerInteractionHandlers]);

  const handleOpenDiscussionShortcut = (post) => {
    rememberTrendState();
    setInlineComposerVisible(true);
    openDiscussion(post.id);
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
    closeDetail();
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
    <SidebarActionsProvider
      value={{
        onNavigate: handleNavigate,
        onAddNews: handleAddNews,
        onLogout: handleLogout,
      }}
    >
      <PostProfileProvider onOpenProfile={handleProfileOpen}>
      <div className={`${layoutStyles.page} ${styles.detailPage}`}>
      <div className={`${layoutStyles.layout} ${styles.detailLayout}`}>
        <NavigationSidebar
          className={layoutStyles.sidebarRail}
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
                        <FeedItemList
                          type={FEED_ITEM_TYPE.post}
                          items={orderedPosts}
                          showEmptyState={false}
                          onOpenDiscussion={handleOpenDiscussionShortcut}
                          onEditPost={handleEditPost}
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
                contentComponentProps={{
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
            aria-label="foro"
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
    </PostProfileProvider>
    </SidebarActionsProvider>
  );
}
