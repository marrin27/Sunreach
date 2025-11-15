import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";

import layoutStyles from "../../shared/styles/AppLayout.module.css";
import threeColumnStyles from "../../shared/styles/ThreeColumnLayout.module.css";
import styles from "./Historial.module.css";
import { NavigationSidebar } from "../../components/NavigationSidebar";
import { Post } from "../../components/Post";
import { PostDetailPanel } from "../../components/PostDetailPanel";
import AsideSearch from "../../components/AsideSearch";
import FeaturedSourcesPanel from "../../components/FeaturedSourcesPanel";
import { formatNumber, formatRelativeTime } from "../../shared/utils/date";
import {
  historyTabs,
  historyPosts,
  historyComments,
  historyPeople,
  historyTrends,
  historySources,
} from "./Historial.data";

const CURRENT_USER_REPLY = {
  displayName: "Redacción 24/7",
  handle: "@tu_redaccion",
  initials: "TR",
};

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
  initialScrollTop = 0,
  isProfileNavActive = false,
  onSubmitGlobalSearch,
}) {
  // Pestaña actualmente seleccionada en el historial.
  const [activeTab, setActiveTab] = useState(initialActiveTab ?? "posts");
  // Identificador de la publicación seleccionada para abrir el detalle.
  const [selectedPostId, setSelectedPostId] = useState(null);
  // Registro local de las reacciones aplicadas sobre cada comentario listado.
  const [commentReactions, setCommentReactions] = useState(() =>
    buildCommentReactions(historyComments)
  );
  // Identificador del comentario que mantiene visible el compositor de respuesta.
  const [activeReplyComposer, setActiveReplyComposer] = useState(null);
  // Borradores de respuesta que todavía no fueron enviados.
  const [replyDrafts, setReplyDrafts] = useState({});
  // Respuestas creadas por la cuenta actual durante la sesión.
  const [authoredReplies, setAuthoredReplies] = useState({});
  // Referencia al contenedor desplazable del panel principal.
  const scrollContainerRef = useRef(null);
  // Registro de la última posición de scroll conocida para restaurarla.
  const latestScrollTopRef = useRef(initialScrollTop ?? 0);

  // Sincroniza la pestaña activa si la navegación externa aporta un estado previo.
  useEffect(() => {
    const normalizedInitialTab = initialActiveTab ?? "posts";
    setActiveTab((previousTab) =>
      previousTab === normalizedInitialTab ? previousTab : normalizedInitialTab
    );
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

  // Genera una instantánea del estado visible para restaurarlo al volver a la vista.
  const buildHistorySnapshot = useCallback(
    (overrides = {}) => {
      const node = scrollContainerRef.current;
      const currentScrollTop = node?.scrollTop ?? latestScrollTopRef.current ?? 0;
      const snapshot = {
        activeTab,
        scrollTop: currentScrollTop,
        ...overrides,
      };

      latestScrollTopRef.current = snapshot.scrollTop;
      return snapshot;
    },
    [activeTab]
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
      if (typeof onRememberState === "function") {
        onRememberState(buildHistorySnapshot());
      }
    };
  }, [buildHistorySnapshot, onRememberState]);

  // Atajos para exponer los listados de la pestaña activa.
  const activePosts = useMemo(() => (activeTab === "posts" ? historyPosts : []), [activeTab]);
  const activeComments = useMemo(() => {
    if (activeTab !== "comentarios") {
      return [];
    }

    return historyComments.map((comment) => ({
      ...comment,
      replies: (comment.replies ?? []).map((reply) => ({
        ...reply,
        relativeTime: reply.relativeTime ?? formatRelativeTime(reply.postedAt),
      })),
    }));
  }, [activeTab]);
  const activePeople = useMemo(
    () => (activeTab === "personas" ? historyPeople : []),
    [activeTab]
  );

  useEffect(() => {
    if (activeTab !== "comentarios") {
      setActiveReplyComposer(null);
    }
  }, [activeTab]);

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

  useEffect(() => {
    setReplyDrafts((previous) => {
      const nextDrafts = {};
      activeComments.forEach((comment) => {
        if (previous[comment.id]) {
          nextDrafts[comment.id] = previous[comment.id];
        }
      });
      return nextDrafts;
    });

    setAuthoredReplies((previous) => {
      const nextReplies = {};
      activeComments.forEach((comment) => {
        if (previous[comment.id]) {
          nextReplies[comment.id] = previous[comment.id];
        }
      });
      return nextReplies;
    });
  }, [activeComments]);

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
      latestScrollTopRef.current = node.scrollTop ?? 0;
    } else {
      latestScrollTopRef.current = 0;
    }
  };

  // Navega a otra sección desde el sidebar conservando el contexto actual.
  const handleNavigate = (section) => {
    const snapshot = buildHistorySnapshot();
    onRememberState?.(snapshot);
    onNavigateSection?.(section);
  };

  // Solicita abrir el compositor global guardando la posición actual.
  const handleAddNews = () => {
    const snapshot = buildHistorySnapshot();
    onRememberState?.(snapshot);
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

    const snapshot = buildHistorySnapshot();
    onRememberState?.(snapshot);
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
    const snapshot = buildHistorySnapshot();
    onRememberState?.(snapshot);
    onSubmitGlobalSearch?.(query, {
      originView: "history",
      originSection: "Historial",
      stateSnapshot: snapshot,
    });
  };

  // Publicación seleccionada que se mostrará en el panel de detalle.
  const selectedPost = useMemo(() => {
    if (activeTab !== "posts" || !selectedPostId) {
      return null;
    }

    return historyPosts.find((post) => post.id === selectedPostId) ?? null;
  }, [activeTab, selectedPostId]);

  // Limpia la selección cuando la pestaña activa cambia externamente.
  useEffect(() => {
    if (activeTab !== "posts") {
      setSelectedPostId(null);
    }
  }, [activeTab]);

  const handleSelectPost = (post) => {
    if (!post) {
      return;
    }

    setSelectedPostId(post.id);
  };

  const handleClosePostDetail = () => {
    setSelectedPostId(null);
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

  const handleToggleReplyComposer = (commentId) => {
    setActiveReplyComposer((previous) => (previous === commentId ? null : commentId));
  };

  const handleReplyDraftChange = (commentId, nextValue) => {
    setReplyDrafts((previous) => ({ ...previous, [commentId]: nextValue }));
  };

  const handleSubmitReply = (event, commentId) => {
    event.preventDefault();

    const draft = (replyDrafts[commentId] ?? "").trim();
    if (!draft) {
      return;
    }

    const now = new Date();
    const timestamp = now.toISOString();
    const newReply = {
      id: `${commentId}-reply-${now.getTime()}`,
      displayName: CURRENT_USER_REPLY.displayName,
      handle: CURRENT_USER_REPLY.handle,
      initials: CURRENT_USER_REPLY.initials,
      text: draft,
      postedAt: timestamp,
      relativeTime: formatRelativeTime(timestamp),
      likes: 0,
      dislikes: 0,
    };

    setAuthoredReplies((previous) => {
      const authored = previous[commentId] ?? [];
      return {
        ...previous,
        [commentId]: [...authored, newReply],
      };
    });

    setReplyDrafts((previous) => ({ ...previous, [commentId]: "" }));
  };

  const handleCancelReply = (commentId) => {
    setReplyDrafts((previous) => ({ ...previous, [commentId]: "" }));
    setActiveReplyComposer((previous) => (previous === commentId ? null : previous));
  };

  const getCommentReplies = (comment) => {
    const authored = authoredReplies[comment.id] ?? [];
    return [...(comment.replies ?? []), ...authored];
  };

  // Renderiza cada comentario con las mismas interacciones disponibles en los hilos de los posts.
  const renderCommentItem = (comment) => {
    const reaction =
      commentReactions[comment.id] ?? {
        likes: comment.likes ?? 0,
        dislikes: comment.dislikes ?? 0,
        liked: false,
        disliked: false,
      };
    const replies = getCommentReplies(comment);
    const replyDraft = replyDrafts[comment.id] ?? "";
    const isComposerVisible = activeReplyComposer === comment.id;
    const relatedLabel = buildRelatedPostLabel(comment);
    const totalReplies = replies.length;

    return (
      <li key={comment.id}>
        <article className={styles.commentItem}>
          <button
            type="button"
            className={`${styles.commentAvatar} ${styles.commentAvatarButton}`.trim()}
            style={{ "--avatar-color": comment.avatarColor }}
            onClick={() => handleOpenProfile(comment)}
            aria-label={`Abrir perfil de ${comment.displayName}`}
          >
            {comment.initials}
          </button>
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
            <p className={styles.commentText}>{comment.text}</p>
            <div className={styles.commentContext}>
              <span className={styles.commentContextLabel} title={relatedLabel}>
                {relatedLabel}
              </span>
            </div>
            <div className={styles.commentActionsRow}>
              <button
                type="button"
                className={`${styles.commentActionButton} ${
                  isComposerVisible ? styles.commentActionButtonActive : ""
                }`.trim()}
                aria-label={
                  isComposerVisible
                    ? "Ocultar compositor de respuesta"
                    : "Responder al comentario"
                }
                aria-pressed={isComposerVisible}
                onClick={() => handleToggleReplyComposer(comment.id)}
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
                onClick={() => handleCommentReaction(comment.id, "likes")}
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
                onClick={() => handleCommentReaction(comment.id, "dislikes")}
              >
                <i
                  className={`fa-${reaction.disliked ? "solid" : "regular"} fa-thumbs-down ${styles.commentActionIcon}`}
                  aria-hidden="true"
                ></i>
                <span>{formatNumber(reaction.dislikes)}</span>
              </button>
            </div>
            {isComposerVisible ? (
              <form
                className={styles.commentReplyComposer}
                onSubmit={(event) => handleSubmitReply(event, comment.id)}
              >
                <textarea
                  className={styles.commentReplyInput}
                  value={replyDraft}
                  onChange={(event) => handleReplyDraftChange(comment.id, event.target.value)}
                  placeholder="Responder públicamente"
                  rows={3}
                ></textarea>
                <div className={styles.commentReplyActions}>
                  <button
                    type="button"
                    className={styles.commentReplyCancel}
                    onClick={() => handleCancelReply(comment.id)}
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    className={styles.commentReplySubmit}
                    disabled={!replyDraft.trim()}
                  >
                    Responder
                  </button>
                </div>
              </form>
            ) : null}
            {replies.length > 0 ? (
              <ul className={styles.commentReplyList}>
                {replies.map((reply) => {
                  const replyAvatarStyle = reply.avatarColor
                    ? { "--avatar-color": reply.avatarColor }
                    : undefined;

                  return (
                    <li key={reply.id} className={styles.commentReplyItem}>
                      <button
                        type="button"
                        className={`${styles.commentReplyAvatar} ${styles.commentAvatarButton}`.trim()}
                        style={replyAvatarStyle}
                        onClick={() => handleOpenProfile(reply)}
                        aria-label={`Abrir perfil de ${reply.displayName}`}
                      >
                        {reply.initials ?? (reply.displayName ?? reply.handle ?? "").slice(0, 2).toUpperCase()}
                      </button>
                      <div className={styles.commentReplyBody}>
                        <div className={styles.commentReplyMeta}>
                          <button
                            type="button"
                            className={styles.commentNameButton}
                            onClick={() => handleOpenProfile(reply)}
                          >
                            {reply.displayName}
                          </button>
                          <span className={styles.commentHandle}>{reply.handle}</span>
                          <span className={styles.commentTime}>{
                            reply.relativeTime ?? formatRelativeTime(reply.postedAt)
                          }</span>
                        </div>
                        <p className={styles.commentReplyText}>{reply.text}</p>
                      </div>
                    </li>
                  );
                })}
              </ul>
            ) : null}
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
          className={`${layoutStyles.contentRegion} ${threeColumnStyles.threeColumnLayout} ${styles.contentArea}`.trim()}
        >
          <div className={threeColumnStyles.threeColumnMain}>
            <section className={styles.historyMain} aria-label="Actividad reciente">
              <div className={styles.historyScrollArea} ref={scrollContainerRef}>
                {selectedPost ? (
                  <div className={styles.historyDetail}>
                    <PostDetailPanel
                      post={selectedPost}
                      onBack={handleClosePostDetail}
                      backButtonAriaLabel="Volver al historial"
                      postComponentProps={{
                        onOpenProfile: handleOpenProfile,
                      }}
                    />
                  </div>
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
