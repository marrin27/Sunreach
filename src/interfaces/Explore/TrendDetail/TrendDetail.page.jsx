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
import { TabsNav } from "../../../components/TabsNav";
import { Post } from "../../../components/Post";
import { PostDetailPanel } from "../../../components/PostDetailPanel";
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
  initialScrollTop = 0,
  onRememberState,
  onOpenProfile,
  isProfileNavActive = false,
}) {
  // Estado interno para alternar entre las pestañas "Top" y "Recientes".
  const [activeConversationTab, setActiveConversationTab] = useState("top");
  // Identificador de la publicación seleccionada para mostrarla con comentarios.
  const [selectedPostId, setSelectedPostId] = useState(null);
  // Referencia al compositor en línea del detalle para poder focalizarlo.
  const inlineComposerRef = useRef(null);
  // Seguimiento de la visibilidad del compositor para replicar el botón "Comentar".
  const [isInlineComposerVisible, setInlineComposerVisible] = useState(true);
  // Contenedor desplazable cuya posición debemos recordar al abandonar el detalle.
  const scrollAreaRef = useRef(null);
  const latestScrollTopRef = useRef(initialScrollTop);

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
    () => buildTrendPosts(resolvedTrend),
    [resolvedTrend]
  );

  // Reiniciamos el estado de pestañas y selección al cambiar de tendencia.
  useEffect(() => {
    setActiveConversationTab("top");
    setSelectedPostId(null);
    setInlineComposerVisible(true);
  }, [trendId]);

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

  // Mantiene sincronizada la última posición de scroll conocida con la prop inicial.
  useEffect(() => {
    latestScrollTopRef.current = initialScrollTop;
  }, [initialScrollTop]);

  // Construye un snapshot reutilizable con la posición actual del listado.
  const rememberTrendState = useCallback(
    (overrides = {}) => {
      const node = scrollAreaRef.current;
      const currentScrollTop = node?.scrollTop ?? latestScrollTopRef.current ?? 0;
      const snapshot = {
        scrollTop: currentScrollTop,
        ...overrides,
      };

      latestScrollTopRef.current = currentScrollTop;
      onRememberState?.(snapshot);
      return snapshot;
    },
    [onRememberState]
  );

  // Guarda la posición actual cuando el detalle se desmonta.
  useEffect(() => {
    return () => {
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
    latestScrollTopRef.current = node.scrollTop ?? latestScrollTopRef.current ?? 0;

    return () => {
      node.removeEventListener("scroll", handleScroll);
    };
  }, [selectedPost]);

  // Restaura la posición recordada al volver a mostrar la cronología.
  useLayoutEffect(() => {
    if (selectedPost) {
      return undefined;
    }

    const node = scrollAreaRef.current;
    if (!node) {
      return undefined;
    }

    const targetScrollTop = initialScrollTop ?? 0;
    const currentScrollTop = node.scrollTop ?? 0;

    if (Math.abs(currentScrollTop - targetScrollTop) <= 1) {
      latestScrollTopRef.current = currentScrollTop;
      return undefined;
    }

    // Forzar la posición antes del repintado evita que el listado rebote al cerrar el detalle.
    const previousBehavior = node.style.scrollBehavior;
    node.style.scrollBehavior = "auto";
    node.scrollTop = targetScrollTop;
    node.style.scrollBehavior = previousBehavior;
    latestScrollTopRef.current = node.scrollTop ?? targetScrollTop;

    return undefined;
  }, [initialScrollTop, selectedPost]);

  const handleProfileOpen = useCallback(
    (profileData) => {
      if (typeof onOpenProfile !== "function" || !profileData) {
        return;
      }

      const snapshot = rememberTrendState();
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
      handleProfileOpen({
        displayName: "Agencia Global",
        handle: "@agenciaglobal",
        initials: "AG",
      });
      return;
    }

    rememberTrendState();
    onNavigateSection?.(label);
  };

  const handleLogout = () => {
    onLogout?.();
  };

  const handleAddNews = () => {
    const snapshot = rememberTrendState();
    onRequestAddNews?.({
      originView: `trend-${trendId}`,
      originSection: "Explorar",
      stateSnapshot: snapshot,
      originTrendId: trendId,
    });
  };

  const handleBack = () => {
    rememberTrendState();
    onCloseTrend?.();
  };

  // Abre la publicación seleccionada dentro del propio detalle de tendencia.
  const handleSelectPost = (post) => {
    rememberTrendState();
    setInlineComposerVisible(true);
    setSelectedPostId(post.id);
  };

  // Vuelve al listado de publicaciones ocultando los comentarios.
  const handleClosePostDetail = () => {
    setInlineComposerVisible(true);
    setSelectedPostId(null);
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
                    <button
                      type="button"
                      className={styles.backButton}
                      onClick={handleBack}
                      aria-label="Volver a explorar"
                    >
                      <i className="fa-solid fa-arrow-left" aria-hidden="true"></i>
                    </button>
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
                        <div className={styles.postsList}>
                          {orderedPosts.map((post) => (
                            <Post
                              key={post.id}
                              post={post}
                              onSelect={handleSelectPost}
                              onOpenProfile={handleProfileOpen}
                            />
                          ))}
                        </div>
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
                postComponentProps={{
                  onOpenReply: handleFocusInlineComposer,
                  inlineComposerRef,
                  onComposerVisibilityChange: setInlineComposerVisible,
                  onOpenProfile: handleProfileOpen,
                }}
              />
            )}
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
