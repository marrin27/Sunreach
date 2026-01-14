import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";

import layoutStyles from "../../shared/styles/AppLayout.module.css";
import threeColumnStyles from "../../shared/styles/ThreeColumnLayout.module.css";
import styles from "./Historial.module.css";
import { NavigationSidebar } from "../../components/NavigationSidebar";
import { Post } from "../../components/Post";
import { PostDetailPanel } from "../../components/PostDetailPanel";
import AsideSearch from "../../components/AsideSearch";
import FeaturedSourcesPanel from "../../components/FeaturedSourcesPanel";
import { TrendPanel } from "../../components/TrendPanel";
import { formatNumber } from "../../shared/utils/date";
import {
  historyTabs,
  historyPosts,
  historyComments,
  historyPeople,
  historySources,
} from "./Historial.data";
import { getExploreParaTiTopTrends } from "../../shared/data/explore";
import { LIMITS } from "../../shared/config/constants";
import { getProfileByHandle } from "../../shared/data/profiles";

function buildCommentReactions(comments = []) {
  return comments.reduce((accumulator, comment) => {
    accumulator[comment.id] = {
      likes: comment.likes ?? 0,
      dislikes: comment.dislikes ?? 0,
      liked: false,
      disliked: false,
    };
    return accumulator;
  }, {});
}

function normalizeHandle(handle) {
  if (typeof handle !== "string") {
    return "";
  }

  const trimmed = handle.trim();
  if (!trimmed) {
    return "";
  }

  return trimmed.startsWith("@") ? trimmed : `@${trimmed}`;
}

function buildRelatedPostLabel(comment) {
  const baseHandle = normalizeHandle(comment?.relatedPost?.authorHandle);
  const postText = comment?.relatedPost?.text ?? "";

  if (!baseHandle && !postText) {
    return "Reacción";
  }

  if (!postText) {
    return `Reacción a ${baseHandle}`;
  }

  return `Reacción a ${baseHandle}: ${postText}`;
}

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
  initialSelectedPostId = null,
  initialSelectedCommentId = null,
  initialScrollTop = 0,
  isProfileNavActive = false,
  onSubmitGlobalSearch,
}) {
  // Pestaña actualmente seleccionada en el historial.
  const [activeTab, setActiveTab] = useState(initialActiveTab ?? "posts");
  // Identificador de la publicación seleccionada para abrir el detalle.
  const [selectedPostId, setSelectedPostId] = useState(initialSelectedPostId);
  const [detailConversationMode, setDetailConversationMode] = useState("comentarios");
  // Comentario que debe enfocarse cuando el detalle proviene de la pestaña de comentarios.
  const [selectedCommentId, setSelectedCommentId] = useState(initialSelectedCommentId);
  // Registro local de las reacciones aplicadas sobre cada comentario listado.
  const limitedHistoryPosts = useMemo(
    () => historyPosts.slice(0, LIMITS.historyMaxPosts),
    []
  );
  const limitedHistoryComments = useMemo(
    () => historyComments.slice(0, LIMITS.historyMaxComments),
    []
  );
  const limitedHistoryPeople = useMemo(
    () => historyPeople.slice(0, LIMITS.historyMaxPeople),
    []
  );

  const [commentReactions, setCommentReactions] = useState(() =>
    buildCommentReactions(limitedHistoryComments)
  );
  // Referencia al contenedor desplazable del panel principal.
  const scrollContainerRef = useRef(null);
  const contentRegionRef = useRef(null);
  // Registro de la última posición de scroll conocida para restaurarla.
  const latestScrollTopRef = useRef(initialScrollTop ?? 0);
  const pendingScrollTopRef = useRef(initialScrollTop ?? 0);
  const didRestoreScrollRef = useRef(false);
  const didRememberRef = useRef(false);
  const didHydrateTabRef = useRef(false);
  const didHydrateSelectedPostRef = useRef(false);
  const didHydrateSelectedCommentRef = useRef(false);
  // Tendencias destacadas reutilizadas desde la portada de Explorar.
  const topExploreTrends = useMemo(() => getExploreParaTiTopTrends(), []);

  // Sincroniza la pestaña activa si la navegación externa aporta un estado previo.
  useEffect(() => {
    if (didHydrateTabRef.current) {
      return;
    }

    const normalizedInitialTab = initialActiveTab ?? "posts";
    setActiveTab((previousTab) =>
      previousTab === normalizedInitialTab ? previousTab : normalizedInitialTab
    );
    didHydrateTabRef.current = true;
  }, [initialActiveTab]);

  useEffect(() => {
    if (didHydrateSelectedPostRef.current) {
      return;
    }

    if (initialSelectedPostId == null) {
      return;
    }

    setSelectedPostId((current) =>
      current == null ? initialSelectedPostId : current
    );
    didHydrateSelectedPostRef.current = true;
  }, [initialSelectedPostId]);

  useEffect(() => {
    if (didHydrateSelectedCommentRef.current) {
      return;
    }

    if (initialSelectedCommentId == null) {
      return;
    }

    setSelectedCommentId(initialSelectedCommentId ?? null);
    didHydrateSelectedCommentRef.current = true;
  }, [initialSelectedCommentId]);

  // Restaura la posición del scroll cuando se monta la vista con historial previo.
  useLayoutEffect(() => {
    const node = scrollContainerRef.current;
    if (!node) {
      return undefined;
    }

    if (didRestoreScrollRef.current) {
      return undefined;
    }

    const targetScrollTop = pendingScrollTopRef.current ?? 0;
    const currentScrollTop = node.scrollTop ?? 0;

    if (Math.abs(currentScrollTop - targetScrollTop) <= 1) {
      latestScrollTopRef.current = currentScrollTop;
      didRestoreScrollRef.current = true;
      return undefined;
    }

    const previousBehavior = node.style.scrollBehavior;
    node.style.scrollBehavior = "auto";
    node.scrollTop = targetScrollTop;
    node.style.scrollBehavior = previousBehavior;
    latestScrollTopRef.current = node.scrollTop ?? targetScrollTop;
    didRestoreScrollRef.current = true;

    return undefined;
  }, []);

  // Actualiza la posición almacenada cada vez que la persona usuaria desplaza el listado.
  useEffect(() => {
    const node = scrollContainerRef.current;
    if (!node) {
      return undefined;
    }

    const handleScroll = () => {
      const currentScrollTop = node.scrollTop ?? 0;
      latestScrollTopRef.current = currentScrollTop;
      pendingScrollTopRef.current = currentScrollTop;
    };

    node.addEventListener("scroll", handleScroll, { passive: true });
    const currentScrollTop = node.scrollTop ?? pendingScrollTopRef.current ?? 0;
    latestScrollTopRef.current = currentScrollTop;
    pendingScrollTopRef.current = currentScrollTop;

    return () => {
      node.removeEventListener("scroll", handleScroll);
    };
  }, []);

  useEffect(() => {
    if (didRestoreScrollRef.current) {
      return;
    }

    const nextScrollTop = Number.isFinite(initialScrollTop) ? initialScrollTop : 0;
    pendingScrollTopRef.current = nextScrollTop;
  }, [initialScrollTop]);

  // Genera una instantánea del estado visible para restaurarlo al volver a la vista.
  const buildHistorySnapshot = useCallback(
    (overrides = {}) => {
      const node = scrollContainerRef.current;
      const currentScrollTop = node?.scrollTop ?? latestScrollTopRef.current ?? 0;
      const snapshot = {
        activeTab,
        scrollTop: currentScrollTop,
        selectedPostId,
        selectedCommentId,
        ...overrides,
      };

      latestScrollTopRef.current = snapshot.scrollTop;
      pendingScrollTopRef.current = snapshot.scrollTop;
      return snapshot;
    },
    [activeTab, selectedCommentId, selectedPostId]
  );

  // Informa al contenedor global cuando cambia la pestaña activa.
  useEffect(() => {
    if (typeof onRememberState !== "function") {
      return;
    }

    onRememberState(buildHistorySnapshot());
  }, [activeTab, buildHistorySnapshot, onRememberState]);

  // Registra el último estado antes de desmontar la vista.
  useEffect(() => {
    return () => {
      if (didRememberRef.current) {
        return;
      }

      if (typeof onRememberState === "function") {
        onRememberState(buildHistorySnapshot());
      }
    };
  }, [buildHistorySnapshot, onRememberState]);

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
  const activeComments = useMemo(() => {
    if (activeTab !== "comentarios") {
      return [];
    }

    return limitedHistoryComments.map((comment) => {
      const relatedPost = comment.relatedPostId
        ? postsById.get(comment.relatedPostId)
        : undefined;
      const relatedComment = relatedPost?.comments?.find(
        (item) => item.id === comment.relatedCommentId
      );

      const derivedRelatedPost =
        comment.relatedPost ||
        (relatedPost
          ? {
              authorHandle: relatedPost.handle,
              text: relatedPost.text,
            }
          : undefined);

      return {
        ...comment,
        relatedPost: derivedRelatedPost,
        relatedPostId: comment.relatedPostId,
        relatedCommentId: comment.relatedCommentId,
        relatedReplyCount: relatedComment?.replies?.length ?? 0,
      };
    });
  }, [activeTab, limitedHistoryComments, postsById]);
  const activePeople = useMemo(
    () => (activeTab === "personas" ? limitedHistoryPeople : []),
    [activeTab, limitedHistoryPeople]
  );

  useEffect(() => {
    setCommentReactions((previous) => {
      const nextState = { ...previous };
      activeComments.forEach((comment) => {
        if (!nextState[comment.id]) {
          nextState[comment.id] = {
            likes: comment.likes ?? 0,
            dislikes: comment.dislikes ?? 0,
            liked: false,
            disliked: false,
          };
        }
      });

      Object.keys(nextState).forEach((commentId) => {
        if (!activeComments.some((comment) => comment.id === commentId)) {
          delete nextState[commentId];
        }
      });

      return nextState;
    });
  }, [activeComments]);

  // Cambia la pestaña restableciendo la posición de scroll y limpiando el detalle.
  const handleTabChange = (tabId) => {
    if (tabId === activeTab) {
      return;
    }

    setActiveTab(tabId);
    setSelectedPostId(null);
    setSelectedCommentId(null);

    const node = scrollContainerRef.current;
    if (node) {
      const previousBehavior = node.style.scrollBehavior;
      node.style.scrollBehavior = "auto";
      node.scrollTop = 0;
      node.style.scrollBehavior = previousBehavior;
      latestScrollTopRef.current = node.scrollTop ?? 0;
    } else {
      latestScrollTopRef.current = 0;
    }
  };

  // Navega a otra sección desde el sidebar conservando el contexto actual.
  const handleNavigate = (section) => {
    const snapshot = buildHistorySnapshot();
    didRememberRef.current = true;
    onRememberState?.(snapshot);
    onNavigateSection?.(section);
  };

  // Solicita abrir el compositor global guardando la posición actual.
  const handleAddNews = () => {
    const snapshot = buildHistorySnapshot();
    didRememberRef.current = true;
    onRememberState?.(snapshot);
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
    onRememberState?.(snapshot);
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
    onRememberState?.(snapshot);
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

  const handleSelectPost = (post) => {
    if (!post) {
      return;
    }

    setSelectedPostId(post.id);
    setSelectedCommentId(null);
    setDetailConversationMode("comentarios");
  };

  const handleOpenDiscussionShortcut = (post) => {
    if (!post) {
      return;
    }

    setSelectedPostId(post.id);
    setSelectedCommentId(null);
    setDetailConversationMode("discursion");
  };

  const handleEditPost = (post) => {
    if (!post) {
      return;
    }

    const snapshot = buildHistorySnapshot();
    didRememberRef.current = true;
    onRememberState?.(snapshot);
    onRequestAddNews?.({
      originView: "history",
      originSection: "Historial",
      stateSnapshot: snapshot,
      presetPost: post,
    });
  };

  const handleSelectComment = (comment) => {
    if (!comment) {
      return;
    }

    const targetPostId = comment.relatedPostId;
    if (!targetPostId) {
      return;
    }

    setSelectedPostId(targetPostId);
    setSelectedCommentId(comment.relatedCommentId ?? null);
  };

  const handleClosePostDetail = () => {
    setSelectedPostId(null);
    setSelectedCommentId(null);
    setDetailConversationMode("comentarios");
  };

  const handleCommentReaction = (commentId, type) => {
    setCommentReactions((previous) => {
      const current = previous[commentId];
      if (!current) {
        return previous;
      }

      const nextState = { ...previous };
      const nextReaction = { ...current };

      if (type === "likes") {
        const shouldLike = !nextReaction.liked;
        nextReaction.likes = Math.max(0, nextReaction.likes + (shouldLike ? 1 : -1));
        nextReaction.liked = shouldLike;
        if (shouldLike && nextReaction.disliked) {
          nextReaction.disliked = false;
          nextReaction.dislikes = Math.max(0, nextReaction.dislikes - 1);
        }
      } else if (type === "dislikes") {
        const shouldDislike = !nextReaction.disliked;
        nextReaction.dislikes = Math.max(0, nextReaction.dislikes + (shouldDislike ? 1 : -1));
        nextReaction.disliked = shouldDislike;
        if (shouldDislike && nextReaction.liked) {
          nextReaction.liked = false;
          nextReaction.likes = Math.max(0, nextReaction.likes - 1);
        }
      }

      nextState[commentId] = nextReaction;
      return nextState;
    });
  };

  // Renderiza cada comentario replicando el listado del feed principal sin mostrar subrespuestas.
  const renderCommentItem = (comment) => {
    const commentProfile = getProfileByHandle(comment?.handle, comment ?? {});
    const reaction =
      commentReactions[comment.id] ?? {
        likes: comment.likes ?? 0,
        dislikes: comment.dislikes ?? 0,
        liked: false,
        disliked: false,
      };
    const relatedLabel = buildRelatedPostLabel(comment);
    const totalReplies = comment.relatedReplyCount ?? 0;

    const handleItemClick = () => {
      handleSelectComment(comment);
    };

    const handleItemKeyDown = (event) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        handleSelectComment(comment);
      }
    };

    return (
      <li key={comment.id}>
        <article
          className={styles.commentItem}
          role="button"
          tabIndex={0}
          onClick={handleItemClick}
          onKeyDown={handleItemKeyDown}
        >
          <button
            type="button"
            className={`${styles.commentAvatar} ${styles.commentAvatarButton}`.trim()}
            style={{ "--avatar-color": commentProfile?.avatarColor ?? comment.avatarColor }}
            onClick={(event) => {
              event.stopPropagation();
              handleOpenProfile(commentProfile ?? comment);
            }}
            aria-label={`Abrir perfil de ${commentProfile?.displayName ?? comment.displayName}`}
          >
            {commentProfile?.avatarUrl ? (
              <img
                src={commentProfile.avatarUrl}
                alt={`Avatar de ${commentProfile.displayName ?? comment.displayName}`}
                className={styles.commentAvatarImage}
                loading="lazy"
              />
            ) : (
              commentProfile?.initials ?? comment.initials
            )}
          </button>
          <div className={styles.commentContent}>
            <header className={styles.commentHeader}>
              <button
                type="button"
                className={styles.commentNameButton}
                onClick={(event) => {
                  event.stopPropagation();
                  handleOpenProfile(commentProfile ?? comment);
                }}
              >
                {commentProfile?.displayName ?? comment.displayName}
              </button>
              <span className={styles.commentHandle}>{commentProfile?.handle ?? comment.handle}</span>
              <span aria-hidden="true">·</span>
              <span className={styles.commentTime}>{comment.time}</span>
            </header>
            <p className={styles.commentText}>{comment.text}</p>
            <div className={styles.commentContext}>
              <span className={styles.commentContextLabel} title={relatedLabel}>
                {relatedLabel}
              </span>
            </div>
            <div className={styles.commentActionsRow}>
              <button
                type="button"
                className={styles.commentActionButton}
                aria-label={`Ver conversación (${formatNumber(totalReplies)})`}
                onClick={(event) => {
                  event.stopPropagation();
                  handleSelectComment(comment);
                }}
              >
                <i
                  className={`fa-regular fa-comment-dots ${styles.commentActionIcon}`}
                  aria-hidden="true"
                ></i>
                <span>{formatNumber(totalReplies)}</span>
              </button>
              <button
                type="button"
                className={`${styles.commentActionButton} ${
                  reaction.liked ? styles.commentActionButtonActive : ""
                }`.trim()}
                aria-label={`Me gusta (${formatNumber(reaction.likes)})`}
                aria-pressed={reaction.liked}
                onClick={(event) => {
                  event.stopPropagation();
                  handleCommentReaction(comment.id, "likes");
                }}
              >
                <i
                  className={`fa-${reaction.liked ? "solid" : "regular"} fa-thumbs-up ${styles.commentActionIcon}`}
                  aria-hidden="true"
                ></i>
                <span>{formatNumber(reaction.likes)}</span>
              </button>
              <button
                type="button"
                className={`${styles.commentActionButton} ${
                  reaction.disliked ? styles.commentActionButtonActive : ""
                }`.trim()}
                aria-label={`No me gusta (${formatNumber(reaction.dislikes)})`}
                aria-pressed={reaction.disliked}
                onClick={(event) => {
                  event.stopPropagation();
                  handleCommentReaction(comment.id, "dislikes");
                }}
              >
                <i
                  className={`fa-${reaction.disliked ? "solid" : "regular"} fa-thumbs-down ${styles.commentActionIcon}`}
                  aria-hidden="true"
                ></i>
                <span>{formatNumber(reaction.dislikes)}</span>
              </button>
            </div>
          </div>
        </article>
      </li>
    );
  };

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
                    onOpenProfile={handleOpenProfile}
                    postComponentProps={{
                      initialCommentId: selectedCommentId,
                    }}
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
                          {activePosts.length > 0 ? (
                            <ul className={styles.postsList}>
                              {activePosts.map((post) => (
                                <li key={post.id}>
                                  <Post
                                    post={post}
                                    onSelect={handleSelectPost}
                                    onOpenDiscussion={handleOpenDiscussionShortcut}
                                    onEditPost={handleEditPost}
                                    onOpenProfile={handleOpenProfile}
                                  />
                                </li>
                              ))}
                            </ul>
                          ) : (
                            <p className={styles.emptyState}>
                              Todavía no guardaste publicaciones aquí.
                            </p>
                          )}
                        </section>
                      ) : null}

                      {activeTab === "comentarios" ? (
                        <section
                          id="history-panel-comentarios"
                          aria-label="Historial de comentarios"
                          role="tabpanel"
                          tabIndex={0}
                        >
                          {activeComments.length > 0 ? (
                            <ul className={styles.commentList}>
                              {activeComments.map((comment) => renderCommentItem(comment))}
                            </ul>
                          ) : (
                            <p className={styles.emptyState}>
                              No tienes comentarios registrados aún.
                            </p>
                          )}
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
            className={`${threeColumnStyles.threeColumnAside} ${styles.asideRail}`.trim()}
            aria-label="Panel de contexto"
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
          </aside>
        </div>
      </div>
    </div>
  );
}
