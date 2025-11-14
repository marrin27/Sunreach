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
import styles from "./Historial.module.css";
import { NavigationSidebar } from "../../components/NavigationSidebar";
import { TabsNav } from "../../components/TabsNav";
import { Post } from "../../components/Post";
import AsideSearch from "../../components/AsideSearch";
import FeaturedSourcesPanel from "../../components/FeaturedSourcesPanel";
import {
  historyTabs,
  historyPosts,
  historyComments,
  historyPeople,
  historyTrends,
  historySources,
} from "./Historial.data";

/**
 * Vista de "Historial" que replica la disposición en tres columnas y el estilo
 * general de los listados de búsqueda, eliminando los controles de filtro.
 * Permite conmutar entre publicaciones, comentarios y perfiles, almacenando el
 * estado para restaurarlo al regresar desde otras secciones.
 */
export default function HistorialPage({
  activeSection,
  onNavigateSection,
  onLogout,
  onRequestAddNews,
  onOpenProfile,
  onRememberState,
  initialActiveTab = "posts",
  initialScrollTop = 0,
  isProfileNavActive = false,
  onSubmitGlobalSearch,
}) {
  // Pestaña actualmente seleccionada en el historial.
  const [activeTab, setActiveTab] = useState(initialActiveTab ?? "posts");
  // Referencia al contenedor desplazable del panel principal.
  const scrollContainerRef = useRef(null);
  // Registro de la última posición de scroll conocida para restaurarla.
  const latestScrollTopRef = useRef(initialScrollTop ?? 0);

  // Sincroniza la pestaña activa si la navegación externa aporta un estado previo.
  useEffect(() => {
    setActiveTab(initialActiveTab ?? "posts");
  }, [initialActiveTab]);

  // Restaura la posición del scroll cuando se monta la vista con historial previo.
  useLayoutEffect(() => {
    const node = scrollContainerRef.current;
    if (!node) {
      return undefined;
    }

    const targetScrollTop = initialScrollTop ?? 0;
    const currentScrollTop = node.scrollTop ?? 0;

    if (Math.abs(currentScrollTop - targetScrollTop) <= 1) {
      latestScrollTopRef.current = currentScrollTop;
      return undefined;
    }

    const previousBehavior = node.style.scrollBehavior;
    node.style.scrollBehavior = "auto";
    node.scrollTop = targetScrollTop;
    node.style.scrollBehavior = previousBehavior;
    latestScrollTopRef.current = node.scrollTop ?? targetScrollTop;

    return undefined;
  }, [initialScrollTop]);

  // Actualiza la posición almacenada cada vez que la persona usuaria desplaza el listado.
  useEffect(() => {
    const node = scrollContainerRef.current;
    if (!node) {
      return undefined;
    }

    const handleScroll = () => {
      latestScrollTopRef.current = node.scrollTop ?? 0;
    };

    node.addEventListener("scroll", handleScroll, { passive: true });
    latestScrollTopRef.current = node.scrollTop ?? initialScrollTop ?? 0;

    return () => {
      node.removeEventListener("scroll", handleScroll);
    };
  }, [initialScrollTop]);

  // Guarda el estado visible del historial para que pueda restaurarse tras navegar.
  const rememberHistoryState = useCallback(
    (overrides = {}) => {
      const node = scrollContainerRef.current;
      const currentScrollTop = node?.scrollTop ?? latestScrollTopRef.current ?? 0;
      const snapshot = {
        activeTab,
        scrollTop: currentScrollTop,
        ...overrides,
      };

      latestScrollTopRef.current = currentScrollTop;
      onRememberState?.(snapshot);
      return snapshot;
    },
    [activeTab, onRememberState]
  );

  // Registra el último estado antes de desmontar la vista.
  useEffect(() => {
    return () => {
      rememberHistoryState();
    };
  }, [rememberHistoryState]);

  // Atajos para exponer los listados de la pestaña activa.
  const activePosts = useMemo(() => (activeTab === "posts" ? historyPosts : []), [activeTab]);
  const activeComments = useMemo(
    () => (activeTab === "comentarios" ? historyComments : []),
    [activeTab]
  );
  const activePeople = useMemo(
    () => (activeTab === "personas" ? historyPeople : []),
    [activeTab]
  );

  // Cambia la pestaña restableciendo la posición de scroll.
  const handleTabChange = (tabId) => {
    setActiveTab(tabId);

    const node = scrollContainerRef.current;
    if (node) {
      const previousBehavior = node.style.scrollBehavior;
      node.style.scrollBehavior = "auto";
      node.scrollTop = 0;
      node.style.scrollBehavior = previousBehavior;
    }

    latestScrollTopRef.current = 0;
    rememberHistoryState({ activeTab: tabId, scrollTop: 0 });
  };

  // Navega a otra sección desde el sidebar conservando el contexto actual.
  const handleNavigate = (section) => {
    rememberHistoryState();
    onNavigateSection?.(section);
  };

  // Solicita abrir el compositor global guardando la posición actual.
  const handleAddNews = () => {
    const snapshot = rememberHistoryState();
    onRequestAddNews?.({
      originView: "history",
      originSection: "Historial",
      stateSnapshot: snapshot,
    });
  };

  const handleLogout = () => {
    onLogout?.();
  };

  // Lanza la navegación hacia un perfil recordando la pestaña y el desplazamiento.
  const handleOpenProfile = (profile) => {
    if (!profile) {
      return;
    }

    const snapshot = rememberHistoryState();
    onOpenProfile?.(
      {
        id: profile.handle ?? profile.id ?? profile.displayName,
        displayName: profile.displayName,
        handle: profile.handle,
      },
      {
        originView: "history",
        originSection: "Historial",
        stateSnapshot: snapshot,
        originProfileHandle: profile.handle,
      }
    );
  };

  // Propaga búsquedas realizadas desde el aside para abrir la vista de resultados globales.
  const handleAsideSearchSubmit = (query) => {
    const snapshot = rememberHistoryState();
    onSubmitGlobalSearch?.(query, {
      originView: "history",
      originSection: "Historial",
      stateSnapshot: snapshot,
    });
  };

  // Renderiza un elemento compacto para cada comentario registrado en el historial.
  const renderCommentItem = (comment) => (
    <li key={comment.id}>
      <article className={styles.commentItem}>
        <span
          className={styles.commentAvatar}
          style={{ "--avatar-color": comment.avatarColor }}
          aria-hidden="true"
        >
          {comment.initials}
        </span>
        <div className={styles.commentContent}>
          <header className={styles.commentHeader}>
            <button
              type="button"
              className={styles.commentNameButton}
              onClick={() => handleOpenProfile(comment)}
            >
              {comment.displayName}
            </button>
            <span className={styles.commentHandle}>{comment.handle}</span>
            <span className={styles.commentTime}>{comment.time}</span>
          </header>
          <p className={styles.commentText}>{comment.excerpt}</p>
          <div className={styles.commentContext}>
            <span className={styles.commentContextLabel}>{comment.threadTitle}</span>
            <span className={styles.commentContextMeta}>{comment.threadMeta}</span>
          </div>
        </div>
      </article>
    </li>
  );

  return (
    <div className={`${layoutStyles.page} ${styles.historyPage}`}>
      <div className={`${layoutStyles.layout} ${styles.historyLayout}`}>
        <NavigationSidebar
          className={layoutStyles.sidebarRail}
          activeSection={activeSection}
          isProfileNavActive={isProfileNavActive}
          onNavigate={handleNavigate}
          onAddNews={handleAddNews}
          onLogout={handleLogout}
        />

        <div
          className={`${layoutStyles.contentRegion} ${threeColumnStyles.threeColumnLayout} ${styles.contentArea}`.trim()}
        >
          <div className={threeColumnStyles.threeColumnMain}>
            <section className={styles.historyMain} aria-label="Actividad reciente">
              <div className={styles.historyScrollArea} ref={scrollContainerRef}>
                <div className={styles.historySticky}>
                  <header className={styles.historyHeader}>
                    <div className={styles.titleGroup}>
                      <h1 className={styles.pageTitle}>Historial</h1>
                      <p className={styles.pageSubtitle}>
                        Revisa las publicaciones, interacciones y perfiles que seguiste de cerca.
                      </p>
                    </div>
                    <TabsNav
                      ariaLabel="Categorías del historial"
                      className={styles.tabNav}
                      tabs={historyTabs}
                      activeTab={activeTab}
                      onTabChange={handleTabChange}
                    />
                  </header>
                </div>

                <div className={styles.historyBody}>
                  {activePosts.length > 0 ? (
                    <section aria-label="Historial de publicaciones">
                      <h2 className={styles.sectionTitle}>Publicaciones guardadas</h2>
                      <ul className={styles.postsList}>
                        {activePosts.map((post) => (
                          <li key={post.id}>
                            <Post post={post} onOpenProfile={handleOpenProfile} />
                          </li>
                        ))}
                      </ul>
                    </section>
                  ) : null}

                  {activeComments.length > 0 ? (
                    <section aria-label="Historial de comentarios">
                      <h2 className={styles.sectionTitle}>Comentarios destacados</h2>
                      <ul className={styles.commentList}>
                        {activeComments.map((comment) => renderCommentItem(comment))}
                      </ul>
                    </section>
                  ) : null}

                  {activePeople.length > 0 ? (
                    <section aria-label="Perfiles seguidos recientemente">
                      <h2 className={styles.sectionTitle}>Personas seguidas</h2>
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
                    </section>
                  ) : null}
                </div>
              </div>
            </section>
          </div>

          <aside
            className={`${threeColumnStyles.threeColumnAside} ${styles.asideRail}`.trim()}
            aria-label="Panel de contexto"
          >
            <AsideSearch className={styles.asideSearch} onSubmit={handleAsideSearchSubmit} />

            <section className={styles.trendPanel} aria-labelledby="history-trends-title">
              <div className={styles.trendPanelHeader}>
                <h2 id="history-trends-title" className={styles.insightTitle}>
                  Tendencias que sigues
                </h2>
                <button
                  type="button"
                  className={styles.insightLink}
                  onClick={() => handleNavigate("Explorar")}
                >
                  Ver más
                  <i className="fa-solid fa-arrow-up-right-from-square" aria-hidden="true"></i>
                </button>
              </div>
              <ol className={styles.trendList}>
                {historyTrends.map((trend) => (
                  <li key={trend.id} className={styles.trendItem}>
                    <span className={styles.trendContext}>{trend.context}</span>
                    <span className={styles.trendTopic}>{trend.topic}</span>
                    <span className={styles.trendMeta}>{trend.meta}</span>
                  </li>
                ))}
              </ol>
            </section>

            <FeaturedSourcesPanel
              title="Fuentes que te mantienen al día"
              titleId="history-featured-sources"
              items={historySources}
              headerActionLabel="Gestionar listas"
              headerActionIcon="fa-solid fa-list-check"
              onHeaderAction={() => handleNavigate("Listas")}
              onItemClick={handleOpenProfile}
            />
          </aside>
        </div>
      </div>
    </div>
  );
}
