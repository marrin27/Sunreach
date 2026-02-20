import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import layoutStyles from "../../shared/styles/AppLayout.module.css";
import threeColumnStyles from "../../shared/styles/ThreeColumnLayout.module.css";
import styles from "./Historial.module.css";
import { NavigationSidebar } from "../../components/NavigationSidebar";
import FeedItemList from "../../components/FeedItemList/FeedItemList";
import { FEED_ITEM_TYPE, PostDetailPanel } from "../../components/feeds";
import AsideSearch from "../../components/AsideSearch";
import FeaturedSourcesPanel from "../../components/FeaturedSourcesPanel";
import { TrendPanel } from "../../components/TrendPanel";
import { historyTabs, historyPosts, historyPeople, historySources } from "./Historial.data";
import { getExploreParaTiTopTrends } from "../../shared/data/explore";
import { LIMITS } from "../../shared/config/constants";
import { getProfileByHandle } from "../../shared/data/profiles";
import useParallelAsideScroll from "../../shared/utils/useParallelAsideScroll";
import { useScrollRestore } from "../../shared/hooks/useScrollRestore";
import useRememberState from "../../shared/hooks/useRememberState";
import usePersistOnUnmount from "../../shared/hooks/usePersistOnUnmount";
import { usePostInteraction } from "../../shared/contexts/PostInteractionContext";
import { useAppShell } from "../../shared/contexts/AppShellContext";
import { SidebarActionsProvider } from "../../shared/contexts/SidebarActionsContext";
import { PostProfileProvider } from "../../shared/contexts/PostProfileContext";
import { useViewStateScope } from "../../shared/contexts/ViewStateScopeContext";

/**
 * Vista de "Historial" que replica la disposición en tres columnas y el estilo
 * general de los listados de búsqueda, eliminando los controles de filtro.
 * Permite conmutar entre publicaciones y perfiles, almacenando el
 * estado para restaurarlo al regresar desde otras secciones.
 */
export default function HistorialPage() {
  const {
    onNavigateSection,
    onLogout,
    onRequestAddNews,
    onOpenProfile,
    onSubmitGlobalSearch,
  } = useAppShell();
  const viewStateScope = useViewStateScope();
  const resolvedInitialActiveTab = viewStateScope?.initialActiveTab ?? "posts";
  const resolvedInitialSelectedPostId = viewStateScope?.initialSelectedPostId ?? null;
  const resolvedInitialScrollTop = viewStateScope?.initialScrollTop ?? 0;
  const resolvedRememberState = viewStateScope?.onRememberState;
  // Pestaña actualmente seleccionada en el historial.
  const [activeTab, setActiveTab] = useState(resolvedInitialActiveTab);
  // Identificador de la publicación seleccionada para abrir el detalle.
  const [selectedPostId, setSelectedPostId] = useState(resolvedInitialSelectedPostId);
  const [detailConversationMode, setDetailConversationMode] = useState("comentarios");
  const { registerInteractionHandlers } = usePostInteraction();
  const limitedHistoryPosts = useMemo(
    () => historyPosts.slice(0, LIMITS.historyMaxPosts),
    []
  );
  const limitedHistoryPeople = useMemo(
    () => historyPeople.slice(0, LIMITS.historyMaxPeople),
    []
  );
  // Referencia al contenedor desplazable del panel principal.
  const scrollContainerRef = useRef(null);
  const contentRegionRef = useRef(null);
  const asideRef = useRef(null);
  const { rememberState: rememberSnapshotHook, didRememberRef } = useScrollRestore({
    scrollContainerRef,
    initialScrollTop: resolvedInitialScrollTop,
    isDetailOpen: !!selectedPostId,
  });
  const didHydrateTabRef = useRef(false);
  const didHydrateSelectedPostRef = useRef(false);
  // Tendencias destacadas reutilizadas desde la portada de Explorar.
  const topExploreTrends = useMemo(() => getExploreParaTiTopTrends(), []);

  useParallelAsideScroll({ asideRef, scrollContainerRef: contentRegionRef });

  // Sincroniza la pestaña activa si la navegación externa aporta un estado previo.
  useEffect(() => {
    if (didHydrateTabRef.current) {
      return;
    }

    const normalizedInitialTab = resolvedInitialActiveTab ?? "posts";
    setActiveTab((previousTab) =>
      previousTab === normalizedInitialTab ? previousTab : normalizedInitialTab
    );
    didHydrateTabRef.current = true;
  }, [resolvedInitialActiveTab]);

  useEffect(() => {
    if (didHydrateSelectedPostRef.current) {
      return;
    }

    if (resolvedInitialSelectedPostId == null) {
      return;
    }

    setSelectedPostId((current) =>
      current == null ? resolvedInitialSelectedPostId : current
    );
    didHydrateSelectedPostRef.current = true;
  }, [resolvedInitialSelectedPostId]);


  // El hook useScrollRestore se encarga de restaurar, observar y persistir el scroll.

  // Genera una instantánea del estado visible para restaurarlo al volver a la vista.
  const { remember: buildHistorySnapshot } = useRememberState({
    rememberState: rememberSnapshotHook,
    didRememberRef,
    onRememberState: resolvedRememberState,
    getBasePayload: () => ({
      activeTab,
      selectedPostId,
    }),
  });

  // Informa al contenedor global cuando cambia la pestaña activa.
  useEffect(() => {
    if (typeof resolvedRememberState !== "function") {
      return;
    }

    resolvedRememberState(buildHistorySnapshot());
  }, [activeTab, buildHistorySnapshot, resolvedRememberState]);

  // Registra el último estado antes de desmontar la vista.
  usePersistOnUnmount({
    didRememberRef,
    persist: buildHistorySnapshot,
  });

  // Índice rápido para recuperar publicaciones relacionadas a partir de su identificador.
  const postsById = useMemo(() => {
    const map = new Map();
    limitedHistoryPosts.forEach((post) => {
      map.set(post.id, post);
    });
    return map;
    // historyPosts es un conjunto estático importado; no cambia durante la vida del componente.
  }, [limitedHistoryPosts]);

  // Atajos para exponer los listados de la pestaña activa.
  const activePosts = useMemo(
    () => (activeTab === "posts" ? limitedHistoryPosts : []),
    [activeTab, limitedHistoryPosts]
  );
  const activePeople = useMemo(
    () => (activeTab === "personas" ? limitedHistoryPeople : []),
    [activeTab, limitedHistoryPeople]
  );

  // Cambia la pestaña restableciendo la posición de scroll y limpiando el detalle.
  const handleTabChange = (tabId) => {
    if (tabId === activeTab) {
      return;
    }

    setActiveTab(tabId);
    setSelectedPostId(null);

    const node = scrollContainerRef.current;
    if (node) {
      const previousBehavior = node.style.scrollBehavior;
      node.style.scrollBehavior = "auto";
      node.scrollTop = 0;
      node.style.scrollBehavior = previousBehavior;
    }
  };

  // Navega a otra sección desde el sidebar conservando el contexto actual.
  const handleNavigate = (section) => {
    const snapshot = buildHistorySnapshot();
    didRememberRef.current = true;
    resolvedRememberState?.(snapshot);
    onNavigateSection?.(section);
  };

  // Solicita abrir el compositor global guardando la posición actual.
  const handleAddNews = () => {
    const snapshot = buildHistorySnapshot();
    didRememberRef.current = true;
    resolvedRememberState?.(snapshot);
    onRequestAddNews?.({
      originView: "history",
      originSection: "Historial",
      stateSnapshot: snapshot,
    });
  };

  const handleLogout = () => {
    didRememberRef.current = true;
    onLogout?.();
  };

  // Lanza la navegación hacia un perfil recordando la pestaña y el desplazamiento.
  const handleOpenProfile = (profile) => {
    if (!profile) {
      return;
    }

    const resolvedProfile = getProfileByHandle(profile.handle, profile) ?? profile;
    const snapshot = buildHistorySnapshot();
    didRememberRef.current = true;
    resolvedRememberState?.(snapshot);
    onOpenProfile?.(
      {
        id: resolvedProfile.handle ?? resolvedProfile.id ?? resolvedProfile.displayName,
        displayName: resolvedProfile.displayName,
        handle: resolvedProfile.handle,
      },
      {
        originView: "history",
        originSection: "Historial",
        stateSnapshot: snapshot,
        originProfileHandle: resolvedProfile.handle,
      }
    );
  };

  // Propaga búsquedas realizadas desde el aside para abrir la vista de resultados globales.
  const handleAsideSearchSubmit = (query) => {
    const snapshot = buildHistorySnapshot();
    didRememberRef.current = true;
    resolvedRememberState?.(snapshot);
    onSubmitGlobalSearch?.(query, {
      originView: "history",
      originSection: "Historial",
      stateSnapshot: snapshot,
    });
  };

  // Publicación seleccionada que se mostrará en el panel de detalle.
  const selectedPost = useMemo(() => {
    if (!selectedPostId) {
      return null;
    }

    return postsById.get(selectedPostId) ?? null;
  }, [postsById, selectedPostId]);

  const handleSelectPost = useCallback((post) => {
    if (!post) {
      return;
    }

    setSelectedPostId(post.id);
    setDetailConversationMode("comentarios");
  }, [setDetailConversationMode, setSelectedPostId]);

  useEffect(() => {
    return registerInteractionHandlers({
      openPostDetail: (post) => {
        if (!post?.id) return;
        handleSelectPost(post);
      },
    });
  }, [handleSelectPost, registerInteractionHandlers]);

  const handleOpenDiscussionShortcut = (post) => {
    if (!post) {
      return;
    }

    setSelectedPostId(post.id);
    setDetailConversationMode("discursion");
  };

  const handleEditPost = (post) => {
    if (!post) {
      return;
    }

    const snapshot = buildHistorySnapshot();
    didRememberRef.current = true;
    resolvedRememberState?.(snapshot);
    onRequestAddNews?.({
      originView: "history",
      originSection: "Historial",
      stateSnapshot: snapshot,
      presetPost: post,
    });
  };

  const handleClosePostDetail = () => {
    setSelectedPostId(null);
    setDetailConversationMode("comentarios");
  };

  return (
    <SidebarActionsProvider
      value={{
        onNavigate: handleNavigate,
        onAddNews: handleAddNews,
        onLogout: handleLogout,
      }}
    >
      <PostProfileProvider onOpenProfile={handleOpenProfile}>
      <div className={`${layoutStyles.page} ${styles.historyPage}`}>
      <div className={`${layoutStyles.layout} ${styles.historyLayout}`}>
        <NavigationSidebar
          className={layoutStyles.sidebarRail}
        />

        <div
          ref={contentRegionRef}
          className={`${layoutStyles.contentRegion} ${threeColumnStyles.threeColumnLayout} ${styles.contentArea}`.trim()}
        >
          <div className={threeColumnStyles.threeColumnMain}>
            <section className={styles.historyMain} aria-label="Actividad reciente">
              <div className={styles.historyScrollArea} ref={scrollContainerRef}>
                {selectedPost ? (
                  <PostDetailPanel
                    className={styles.historyDetailPanel}
                    post={selectedPost}
                    onBack={handleClosePostDetail}
                    backButtonAriaLabel="Volver al historial"
                    onEditPost={handleEditPost}
                    visibilityRootRef={contentRegionRef}
                    initialConversationMode={detailConversationMode}
                    autoFocusComposer={detailConversationMode === "discursion"}
                  />
                ) : (
                  <>
                    <div className={styles.historySticky}>
                      <div
                        className={styles.historyTablist}
                        role="tablist"
                        aria-label="Categorías del historial"
                      >
                        {historyTabs.map((tab) => {
                          const isActive = activeTab === tab.id;

                          return (
                            <button
                              key={tab.id}
                              type="button"
                              role="tab"
                              aria-selected={isActive}
                              aria-controls={`history-panel-${tab.id}`}
                              className={`${styles.historyTabButton} ${
                                isActive ? styles.historyTabButtonActive : ""
                              }`.trim()}
                              onClick={() => handleTabChange(tab.id)}
                            >
                              {tab.label}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div className={styles.historyBody}>
                      {activeTab === "posts" ? (
                        <section
                          id="history-panel-posts"
                          aria-label="Historial de publicaciones"
                          role="tabpanel"
                          tabIndex={0}
                        >
                          <FeedItemList
                            type={FEED_ITEM_TYPE.post}
                            items={activePosts}
                            emptyMessage="Todavía no guardaste publicaciones aquí."
                            onOpenDiscussion={handleOpenDiscussionShortcut}
                            onEditPost={handleEditPost}
                          />
                        </section>
                      ) : null}

                      {activeTab === "personas" ? (
                        <section
                          id="history-panel-personas"
                          aria-label="Perfiles seguidos recientemente"
                          role="tabpanel"
                          tabIndex={0}
                        >
                          {activePeople.length > 0 ? (
                            <ul className={styles.peopleList}>
                              {activePeople.map((person) => (
                                <li key={person.id}>
                                  <article className={styles.personCard}>
                                    <button
                                      type="button"
                                      className={styles.personProfileButton}
                                      onClick={() => handleOpenProfile(person)}
                                      aria-label={`Abrir perfil de ${person.displayName}`}
                                    >
                                      <span className={styles.personAvatar} aria-hidden="true">
                                        {person.initials}
                                      </span>
                                      <div className={styles.personInfo}>
                                        <span className={styles.personName}>{person.displayName}</span>
                                        <span className={styles.personHandle}>{person.handle}</span>
                                        <p className={styles.personBio}>{person.bio}</p>
                                      </div>
                                    </button>
                                    <button type="button" className={styles.followButton}>
                                      Seguir
                                    </button>
                                  </article>
                                </li>
                              ))}
                            </ul>
                          ) : (
                            <p className={styles.emptyState}>
                              Sin seguimientos recientes de personas.
                            </p>
                          )}
                        </section>
                      ) : null}

                      {activeTab === "directo" ? (
                        <section
                          id="history-panel-directo"
                          aria-label="Historial de directos"
                          role="tabpanel"
                          tabIndex={0}
                        >
                          <p className={styles.emptyState}>
                            Los directos estarán disponibles próximamente en esta sección.
                          </p>
                        </section>
                      ) : null}
                    </div>
                  </>
                )}
              </div>
            </section>
          </div>

          <aside
            ref={asideRef}
            className={`${threeColumnStyles.threeColumnAside} ${styles.asideRail}`.trim()}
            aria-label="Panel de contexto"
          >
            <div
              className={threeColumnStyles.threeColumnAsideInner}
              data-aside-inner
            >
              <AsideSearch className={styles.asideSearch} onSubmit={handleAsideSearchSubmit} />
              <TrendPanel
                title="Tendencias que sigues"
                titleId="history-trends-title"
                items={topExploreTrends}
                onAction={() => handleNavigate("Explorar")}
              />

              <FeaturedSourcesPanel
                title="Fuentes que te mantienen al día"
                titleId="history-featured-sources"
                items={historySources}
                headerActionLabel="Gestionar listas"
                headerActionIcon="fa-solid fa-list-check"
                onHeaderAction={() => handleNavigate("Listas")}
                onItemClick={handleOpenProfile}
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
