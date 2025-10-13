import { useEffect, useMemo, useRef, useState } from "react";

import styles from "./Home.module.css";
import layoutStyles from "../../shared/styles/AppLayout.module.css";
import { Post } from "../../components/Post";
import { formatRelativeTime } from "../../shared/utils/date";
import {
  createPost,
  createPostComment,
  listPosts,
} from "./home.api";
import { NavigationSidebar } from "../../components/NavigationSidebar";


const CURRENT_USER = {
  displayName: "Redacción 24/7",
  handle: "@tu_redaccion",
  initials: "TU",
};

const HOME_TRENDS = [
  {
    id: "trend-1",
    context: "En tu redacción",
    topic: "#EstacionViva",
    meta: "12,4 mil conversaciones hoy",
  },
  {
    id: "trend-2",
    context: "Reportajes colaborativos",
    topic: "Mercadillos solidarios",
    meta: "Vecindarios de 18 ciudades participando",
  },
  {
    id: "trend-3",
    context: "Última hora",
    topic: "Tormenta atlántica",
    meta: "Cobertura abierta en directo",
  },
];

const HOME_SOURCES = [
  {
    id: "source-1",
    displayName: "Alerta Ciudadana Bilbao",
    handle: "@BilbaoVigilante",
    initials: "AB",
  },
  {
    id: "source-2",
    displayName: "Movilidad Sevilla",
    handle: "@SevillaMueve",
    initials: "MS",
  },
  {
    id: "source-3",
    displayName: "Radio Costa Comunitaria",
    handle: "@RadioCosta",
    initials: "RC",
  },
];

const HOME_BULLETINS = [
  {
    id: "bulletin-1",
    title: "Ronda matinal de corresponsales",
    schedule: "Cada mañana · 08:30",
    actionLabel: "Escuchar",
  },
  {
    id: "bulletin-2",
    title: "Radar climático de proximidad",
    schedule: "Actualización horaria",
    actionLabel: "Abrir panel",
  },
  {
    id: "bulletin-3",
    title: "Agenda cultural vecinal",
    schedule: "Todos los viernes",
    actionLabel: "Ver calendario",
  },
];

function SubscriptionBar({
  items,
  activeId,
  onToggle,
  onOpenAll,
}) {
  if (!items?.length) {
    return (
      <div className={styles.subscriptionBar}>
        <div className={styles.subscriptionScroll}>
          <span className={styles.subscriptionEmpty}>
            Aún no sigues a ningún medio.
          </span>
        </div>
        <button
          type="button"
          className={styles.subscriptionAllButton}
          onClick={onOpenAll}
        >
          <i className="fa-solid fa-rectangle-list" aria-hidden="true"></i>
          <span>Seguidos</span>
        </button>
      </div>
    );
  }

  return (
    <div className={styles.subscriptionBar}>
      <div className={styles.subscriptionScroll}>
        {items.map((item) => {
          const isActive = item.id === activeId;
          return (
            <button
              key={item.id}
              type="button"
              className={`${styles.subscriptionItem} ${
                isActive ? styles.subscriptionItemActive : ""
              }`.trim()}
              aria-pressed={isActive}
              onClick={() => onToggle?.(item.id)}
            >
              <span className={styles.subscriptionAvatar} aria-hidden="true">
                {item.initials}
              </span>
              <span className={styles.subscriptionLabel} title={item.displayName}>
                {item.displayName}
              </span>
            </button>
          );
        })}
      </div>
      <button
        type="button"
        className={styles.subscriptionAllButton}
        onClick={onOpenAll}
      >
        <i className="fa-solid fa-rectangle-list" aria-hidden="true"></i>
        <span>Seguidos</span>
      </button>
    </div>
  );
}

function decorateComment(comment, currentNow) {
  return {
    ...comment,
    time: formatRelativeTime(comment.postedAt, { now: currentNow }),
    replies: (comment.replies ?? []).map((reply) => ({
      ...reply,
      time: formatRelativeTime(reply.postedAt, { now: currentNow }),
    })),
  };
}

function decoratePost(post, currentNow) {
  return {
    ...post,
    time: formatRelativeTime(post.postedAt, { now: currentNow }),
    comments: (post.comments ?? []).map((comment) =>
      decorateComment(comment, currentNow)
    ),
  };
}

export default function HomePage({
  onLogout,
  activeSection = "Inicio",
  onNavigateSection,
  shouldOpenComposer = false,
  onComposerIntentHandled,
} = {}) {
  const [postCollection, setPostCollection] = useState([]);
  const [isLoadingPosts, setIsLoadingPosts] = useState(true);
  const [postsError, setPostsError] = useState(null);
  const [timeReference, setTimeReference] = useState(() => Date.now());
  const [isPublishingPost, setIsPublishingPost] = useState(false);
  const [isSubmittingComment, setIsSubmittingComment] = useState(false);
  const [isSubmittingInlineComment, setIsSubmittingInlineComment] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [contentValue, setContentValue] = useState("");
  const [contentError, setContentError] = useState(false);
  const [mediaItems, setMediaItems] = useState([]);
  const [linkItems, setLinkItems] = useState([]);
  const [isAddingLink, setIsAddingLink] = useState(false);
  const [linkValue, setLinkValue] = useState("");
  const [attachmentError, setAttachmentError] = useState(false);
  const [selectedPostId, setSelectedPostId] = useState(null);
  const [commentComposerPostId, setCommentComposerPostId] = useState(null);
  const [commentValue, setCommentValue] = useState("");
  const inlineComposerRef = useRef(null);
  const [inlineCommentValue, setInlineCommentValue] = useState("");
  const [isInlineComposerVisible, setInlineComposerVisible] = useState(true);
  const fileInputRef = useRef(null);
  const contentRegionRef = useRef(null);
  const postDetailScrollRef = useRef(null);
  const postDetailHeaderRef = useRef(null);
  const [postDetailHeaderHeight, setPostDetailHeaderHeight] = useState(72);
  const [topicValue, setTopicValue] = useState("");
  const [activeSubscriptionId, setActiveSubscriptionId] = useState(null);

  const posts = useMemo(
    () => postCollection.map((post) => decoratePost(post, timeReference)),
    [postCollection, timeReference]
  );
  const selectedPost = posts.find((post) => post.id === selectedPostId) ?? null;
  const selectedPostRaw =
    postCollection.find((post) => post.id === selectedPostId) ?? null;
  const commentComposerPost =
    posts.find((post) => post.id === commentComposerPostId) ?? null;
  const commentComposerPostRaw =
    postCollection.find((post) => post.id === commentComposerPostId) ?? null;

  const subscriptions = useMemo(() => {
    const map = new Map();

    postCollection.forEach((entry) => {
      const key = entry.handle ?? entry.displayName ?? entry.id;
      if (!key || map.has(key)) {
        return;
      }

      const initials = entry.initials
        ? entry.initials
        : (entry.displayName ?? "?").slice(0, 2).toUpperCase();

      map.set(key, {
        id: key,
        displayName: entry.displayName ?? entry.handle ?? "Cuenta",
        handle: entry.handle ?? null,
        initials,
      });
    });

    return Array.from(map.values());
  }, [postCollection]);

  const activeSubscription = useMemo(
    () => subscriptions.find((item) => item.id === activeSubscriptionId) ?? null,
    [subscriptions, activeSubscriptionId]
  );

  const timelinePosts = useMemo(() => {
    if (!activeSubscriptionId) {
      return posts;
    }

    return posts.filter((post) => {
      const key = post.handle ?? post.displayName ?? post.id;
      return key === activeSubscriptionId;
    });
  }, [posts, activeSubscriptionId]);

  const isHomeActive = activeSection === "Inicio";

  useEffect(() => {
    if (!selectedPost) {
      return;
    }

    if (contentRegionRef.current) {
      if (typeof contentRegionRef.current.scrollTo === "function") {
        contentRegionRef.current.scrollTo({ top: 0, behavior: "smooth" });
      } else {
        contentRegionRef.current.scrollTop = 0;
      }
    }

    if (postDetailScrollRef.current) {
      if (typeof postDetailScrollRef.current.scrollTo === "function") {
        postDetailScrollRef.current.scrollTo({ top: 0, behavior: "auto" });
      } else {
        postDetailScrollRef.current.scrollTop = 0;
      }
    }
  }, [selectedPost]);

  useEffect(() => {
    const headerEl = postDetailHeaderRef.current;

    if (!headerEl) {
      return;
    }

    const updateHeaderMetrics = () => {
      const nextHeight = headerEl.getBoundingClientRect().height;
      if (nextHeight) {
        setPostDetailHeaderHeight((current) => {
          const normalized = Math.round(nextHeight);
          return current === normalized ? current : normalized;
        });
      }
    };

    updateHeaderMetrics();

    if (typeof ResizeObserver === "function") {
      const observer = new ResizeObserver(() => updateHeaderMetrics());
      observer.observe(headerEl);

      return () => observer.disconnect();
    }

    if (typeof window !== "undefined") {
      const handleResize = () => updateHeaderMetrics();
      window.addEventListener("resize", handleResize);
      return () => window.removeEventListener("resize", handleResize);
    }
  }, [selectedPost, isInlineComposerVisible]);

  useEffect(() => {
    let isActive = true;

    const loadPosts = async () => {
      setIsLoadingPosts(true);
      setPostsError(null);

      try {
        const data = await listPosts();
        if (!isActive) {
          return;
        }

        setPostCollection(data);
        setTimeReference(Date.now());
      } catch (error) {
        if (!isActive) {
          return;
        }

        console.error("Error al cargar las noticias", error);
        setPostsError("No se pudieron cargar las noticias. Inténtalo de nuevo más tarde.");
      } finally {
        if (isActive) {
          setIsLoadingPosts(false);
        }
      }
    };

    loadPosts();

    return () => {
      isActive = false;
    };
  }, []);

  const handleOpenCommentComposer = (post) => {
    if (!post) {
      return;
    }

    if (post.id === selectedPostId && isInlineComposerVisible) {
      inlineComposerRef.current?.focus();
      return;
    }

    setCommentComposerPostId(post.id);
    setCommentValue("");
  };

  const handleCloseCommentComposer = () => {
    setIsSubmittingComment(false);
    setCommentComposerPostId(null);
    setCommentValue("");
  };

  const handleNavClick = (label) => {
    if (label === "Inicio" || label === "Explorar") {
      onNavigateSection?.(label);
      return;
    }

    console.info(`La sección ${label} estará disponible próximamente.`);
  };

  const handleSubmitComment = async (event) => {
    event.preventDefault();

    const trimmed = commentValue.trim();
    if (!trimmed || !commentComposerPostRaw) {
      return;
    }

    setIsSubmittingComment(true);

    try {
      const newComment = await createPostComment(commentComposerPostRaw.id, {
        text: trimmed,
      });

      setPostCollection((previous) =>
        previous.map((post) =>
          post.id === commentComposerPostRaw.id
            ? {
                ...post,
                comments: [...(post.comments ?? []), newComment],
                stats: post.stats
                  ? {
                      ...post.stats,
                      replies: (post.stats.replies ?? 0) + 1,
                    }
                  : post.stats,
              }
            : post
        )
      );

      setTimeReference(Date.now());
      handleCloseCommentComposer();
    } catch (error) {
      console.error("Error al enviar el comentario", error);
    } finally {
      setIsSubmittingComment(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    if (typeof onLogout === "function") {
      onLogout();
    }
  };

  const handleOpenModal = () => {
    setIsModalOpen(true);
  };

  useEffect(() => {
    if (shouldOpenComposer) {
      handleOpenModal();
      onComposerIntentHandled?.();
    }
  }, [shouldOpenComposer, onComposerIntentHandled]);

  const handleCloseModal = () => {
    setIsPublishingPost(false);
    setIsModalOpen(false);
    setContentValue("");
    setContentError(false);
    setTopicValue("");
    setMediaItems((previous) => {
      previous.forEach((item) => {
        if (item.previewUrl) {
          URL.revokeObjectURL(item.previewUrl);
        }
      });
      return [];
    });
    setLinkItems([]);
    setIsAddingLink(false);
    setLinkValue("");
    setAttachmentError(false);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleSelectPost = (post) => {
    setSelectedPostId(post?.id ?? null);
  };

  const handleClosePostDetail = () => {
    setSelectedPostId(null);
    handleCloseCommentComposer();
    setInlineCommentValue("");
    setInlineComposerVisible(true);
  };

  const handleAddMediaClick = () => {
    fileInputRef.current?.click();
  };

  const handleFilesSelected = (event) => {
    const files = Array.from(event.target.files || []);
    if (!files.length) return;

    const acceptedFiles = files.filter(
      (file) => file.type.startsWith("image/") || file.type.startsWith("video/")
    );

    if (!acceptedFiles.length) {
      event.target.value = "";
      return;
    }

    setMediaItems((previous) => [
      ...previous,
      ...acceptedFiles.map((file, index) => ({
        id: `${Date.now()}-${index}`,
        name: file.name,
        type: file.type.startsWith("video") ? "video" : "image",
        previewUrl: URL.createObjectURL(file),
      })),
    ]);

    event.target.value = "";
    setAttachmentError(false);
  };

  const handleToggleLinkInput = () => {
    setIsAddingLink((previous) => !previous);
    setLinkValue("");
  };

  const handleAddLink = () => {
    const value = linkValue.trim();
    if (!value) {
      return;
    }

    setLinkItems((previous) => [
      ...previous,
      {
        id: `${Date.now()}-${previous.length}`,
        url: value,
      },
    ]);
    setLinkValue("");
    setIsAddingLink(false);
    setAttachmentError(false);
  };

  const handleRemoveAttachment = (collection, id) => {
    if (collection === "media") {
      setMediaItems((previous) => {
        const removed = previous.find((item) => item.id === id);
        if (removed?.previewUrl) {
          URL.revokeObjectURL(removed.previewUrl);
        }
        return previous.filter((item) => item.id !== id);
      });
    } else {
      setLinkItems((previous) => previous.filter((item) => item.id !== id));
    }
  };

  const handleToggleSubscription = (subscriptionId) => {
    setActiveSubscriptionId((current) =>
      current === subscriptionId ? null : subscriptionId
    );
  };

  const handleOpenSubscriptionsPanel = () => {
    console.info("Abrir listado completo de seguidos");
  };

  const hasAttachments = mediaItems.length > 0 || linkItems.length > 0;
  const canPublish = Boolean(contentValue.trim()) && hasAttachments;

  useEffect(() => {
    if (!isHomeActive) {
      setSelectedPostId(null);
      handleCloseCommentComposer();
    }
  }, [isHomeActive]);

  useEffect(() => {
    setInlineCommentValue("");
    setInlineComposerVisible(true);
    setIsSubmittingInlineComment(false);
  }, [selectedPostId]);

  const handleInlineCommentSubmit = async (submittedValue, post) => {
    const trimmed = (submittedValue ?? "").trim();
    const targetPostId = post?.id ?? selectedPostRaw?.id ?? null;

    if (!trimmed || !targetPostId) {
      return;
    }

    setIsSubmittingInlineComment(true);

    try {
      const newComment = await createPostComment(targetPostId, {
        text: trimmed,
      });

      setPostCollection((previous) =>
        previous.map((entry) =>
          entry.id === targetPostId
            ? {
                ...entry,
                comments: [...(entry.comments ?? []), newComment],
                stats: entry.stats
                  ? {
                      ...entry.stats,
                      replies: (entry.stats.replies ?? 0) + 1,
                    }
                  : entry.stats,
              }
            : entry
        )
      );

      setTimeReference(Date.now());
    } catch (error) {
      console.error("Error al enviar el comentario", error);
    } finally {
      setIsSubmittingInlineComment(false);
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    const contentIsEmpty = !contentValue.trim();
    const attachmentsAreEmpty = !hasAttachments;

    if (contentIsEmpty) {
      setContentError(true);
    }

    if (attachmentsAreEmpty) {
      setAttachmentError(true);
    }

    if (contentIsEmpty || attachmentsAreEmpty) {
      return;
    }

    setContentError(false);
    setAttachmentError(false);

    setIsPublishingPost(true);

    const topic = topicValue.trim();

    const payload = {
      topic: topic || null,
      text: contentValue.trim(),
      media: mediaItems.map((item) => ({
        id: item.id,
        name: item.name,
        type: item.type,
      })),
      links: linkItems.map((item) => item.url),
    };

    try {
      const newPost = await createPost(payload);
      setPostCollection((previous) => [newPost, ...previous]);
      setTimeReference(Date.now());
      handleCloseModal();
    } catch (error) {
      console.error("Error al publicar la noticia", error);
    } finally {
      setIsPublishingPost(false);
    }
  };

  return (
    <div className={`${layoutStyles.page} ${styles.homePage}`}>
      <div className={`${layoutStyles.layout} ${styles.homeLayout}`}>
        <NavigationSidebar
          className={layoutStyles.sidebarRail}
          activeSection={activeSection}
          onNavigate={handleNavClick}
          onAddNews={handleOpenModal}
          onLogout={handleLogout}
        />

        <div
          ref={contentRegionRef}
          className={`${layoutStyles.contentRegion} ${styles.contentArea}`.trim()}
        >
          <div className={styles.mainColumn}>
            <section className={styles.feed}>
              {!selectedPost ? (
                <div className={styles.feedTimeline}>
                  <div className={styles.feedHeader}>
                    <span className={styles.feedTitle}>Inicio</span>
                    <button
                      type="button"
                      className={styles.feedActionButton}
                      onClick={handleOpenModal}
                    >
                      Añadir noticia
                    </button>
                  </div>
                  <SubscriptionBar
                    items={subscriptions}
                    activeId={activeSubscriptionId}
                    onToggle={handleToggleSubscription}
                    onOpenAll={handleOpenSubscriptionsPanel}
                  />
                  {activeSubscription ? (
                    <div className={styles.subscriptionNotice}>
                      Mostrando noticias de <strong>{activeSubscription.displayName}</strong>.
                      Pulsa de nuevo para ver todo.
                    </div>
                  ) : null}
                  <div className={styles.feedList}>
                    {isLoadingPosts ? (
                      <div className={styles.feedStatus}>Cargando noticias...</div>
                    ) : postsError ? (
                      <div
                        className={`${styles.feedStatus} ${styles.feedStatusError}`.trim()}
                        role="alert"
                      >
                        {postsError}
                      </div>
                    ) : timelinePosts.length > 0 ? (
                      timelinePosts.map((post) => (
                        <Post
                          key={post.id}
                          post={post}
                          onSelect={handleSelectPost}
                          onOpenReply={handleOpenCommentComposer}
                        />
                      ))
                    ) : (
                      <div className={styles.feedStatus}>
                        {activeSubscription
                          ? "No hay noticias recientes de esta suscripción."
                          : "Aún no hay noticias disponibles."}
                      </div>
                    )}
                  </div>
                </div>
              ) : (
                <div className={styles.postDetail}>
                  <div
                    ref={postDetailScrollRef}
                    className={styles.postDetailScroll}
                    style={{
                      "--post-detail-header-height": `${postDetailHeaderHeight}px`,
                      "--comment-thread-sticky-top": `${postDetailHeaderHeight}px`,
                    }}
                  >
                    <header ref={postDetailHeaderRef} className={styles.postDetailHeader}>
                      <button
                        type="button"
                        className={styles.postDetailBack}
                        onClick={handleClosePostDetail}
                        aria-label="Volver al inicio"
                      >
                        <i className="fa-solid fa-arrow-left" aria-hidden="true"></i>
                      </button>
                      <span className={styles.postDetailTitle}>Noticia</span>
                      {!isInlineComposerVisible ? (
                        <button
                          type="button"
                          className={styles.postDetailReplyButton}
                          onClick={() => handleOpenCommentComposer(selectedPost)}
                        >
                          Comentar
                        </button>
                      ) : null}
                    </header>
                    <div className={styles.postDetailContent}>
                      <Post
                        post={selectedPost}
                        showComments
                        onOpenReply={handleOpenCommentComposer}
                        inlineComposerRef={inlineComposerRef}
                        onComposerVisibilityChange={setInlineComposerVisible}
                        inlineCommentValue={inlineCommentValue}
                        onInlineCommentChange={setInlineCommentValue}
                        onInlineCommentSubmit={handleInlineCommentSubmit}
                        isInlineCommentSubmitting={isSubmittingInlineComment}
                      />
                    </div>
                  </div>
                </div>
              )}
            </section>
          </div>

          <aside className={styles.insightsColumn} aria-label="Panel de contexto">
            <section className={styles.insightCard} aria-labelledby="home-trends-title">
              <div className={styles.insightHeader}>
                <h2 id="home-trends-title" className={styles.insightTitle}>
                  Tendencias del vecindario
                </h2>
                <button
                  type="button"
                  className={styles.insightLink}
                  onClick={() => handleNavClick("Explorar")}
                >
                  Ver más
                  <i className="fa-solid fa-arrow-up-right-from-square" aria-hidden="true"></i>
                </button>
              </div>
              <ol className={styles.trendList}>
                {HOME_TRENDS.map((trend) => (
                  <li key={trend.id} className={styles.trendItem}>
                    <span className={styles.trendContext}>{trend.context}</span>
                    <span className={styles.trendTopic}>{trend.topic}</span>
                    <span className={styles.trendMeta}>{trend.meta}</span>
                  </li>
                ))}
              </ol>
            </section>

            <section className={styles.insightCard} aria-labelledby="home-sources-title">
              <div className={styles.insightHeader}>
                <h2 id="home-sources-title" className={styles.insightTitle}>
                  Fuentes sugeridas
                </h2>
                <button
                  type="button"
                  className={styles.insightLink}
                  onClick={handleOpenSubscriptionsPanel}
                >
                  Ver todas
                  <i className="fa-solid fa-users" aria-hidden="true"></i>
                </button>
              </div>
              <div className={styles.sourceList}>
                {HOME_SOURCES.map((source) => (
                  <div key={source.id} className={styles.sourceItem}>
                    <span className={styles.sourceAvatar} aria-hidden="true">
                      {source.initials}
                    </span>
                    <div className={styles.sourceMeta}>
                      <span className={styles.sourceName}>{source.displayName}</span>
                      <span className={styles.sourceHandle}>{source.handle}</span>
                    </div>
                    <button type="button" className={styles.sourceAction}>
                      Seguir
                    </button>
                  </div>
                ))}
              </div>
            </section>

            <section className={styles.insightCard} aria-labelledby="home-bulletins-title">
              <div className={styles.insightHeader}>
                <h2 id="home-bulletins-title" className={styles.insightTitle}>
                  Boletines rápidos
                </h2>
              </div>
              <div className={styles.bulletinList}>
                {HOME_BULLETINS.map((bulletin) => (
                  <div key={bulletin.id} className={styles.bulletinItem}>
                    <span className={styles.bulletinTitle}>{bulletin.title}</span>
                    <span className={styles.bulletinMeta}>{bulletin.schedule}</span>
                    <button type="button" className={styles.bulletinAction}>
                      {bulletin.actionLabel}
                    </button>
                  </div>
                ))}
              </div>
            </section>
          </aside>
        </div>
      </div>

      {isHomeActive && commentComposerPost ? (
        <div
          className={styles.commentModalOverlay}
          role="presentation"
          onClick={handleCloseCommentComposer}
        >
          <div
            className={styles.commentModal}
            role="dialog"
            aria-modal="true"
            aria-labelledby="comment-modal-title"
            onClick={(event) => event.stopPropagation()}
          >
            <header className={styles.commentModalHeader}>
              <span id="comment-modal-title" className={styles.commentModalTitle}>
                Responder a {commentComposerPost.displayName}
              </span>
              <button
                type="button"
                className={styles.commentModalClose}
                onClick={handleCloseCommentComposer}
                aria-label="Cerrar"
              >
                <i className="fa-solid fa-xmark" aria-hidden="true"></i>
              </button>
            </header>
            <div className={styles.commentModalBody}>
              <div className={styles.commentModalContext}>
                <span className={styles.commentModalAvatar} aria-hidden="true">
                  {commentComposerPost.initials}
                </span>
                <div className={styles.commentModalPost}>
                  <div className={styles.commentModalMeta}>
                    <span className={styles.commentModalName}>
                      {commentComposerPost.displayName}
                    </span>
                    <span className={styles.commentModalHandle}>
                      {commentComposerPost.handle}
                    </span>
                    <span className={styles.commentModalTime}>
                      · {commentComposerPost.time}
                    </span>
                  </div>
                  <p className={styles.commentModalText}>{commentComposerPost.text}</p>
                </div>
              </div>
              <form className={styles.commentModalForm} onSubmit={handleSubmitComment}>
                <label className={styles.commentModalField}>
                  <textarea
                    value={commentValue}
                    onChange={(event) => setCommentValue(event.target.value)}
                    placeholder="Escribe tu comentario..."
                    rows={4}
                    aria-label="Escribe tu comentario"
                  ></textarea>
                </label>
                <div className={styles.commentModalActions}>
                  <button
                    type="button"
                    className={styles.commentModalSecondary}
                    onClick={handleCloseCommentComposer}
                    disabled={isSubmittingComment}
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    className={styles.commentModalPrimary}
                    disabled={!commentValue.trim() || isSubmittingComment}
                  >
                    {isSubmittingComment ? "Enviando..." : "Responder"}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      ) : null}

      {isModalOpen ? (
        <div
          className={styles.modalOverlay}
          role="presentation"
          onClick={handleCloseModal}
        >
          <div
            className={styles.modal}
            role="dialog"
            aria-modal="true"
            aria-label="Añadir noticia"
            onClick={(event) => {
              event.stopPropagation();
            }}
          >
            <header className={styles.modalHeader}>
              <button
                type="button"
                className={styles.modalClose}
                aria-label="Cerrar"
                onClick={handleCloseModal}
              >
                <i className="fa-solid fa-xmark" aria-hidden="true"></i>
              </button>
            </header>
            <form className={styles.modalForm} onSubmit={handleSubmit}>
              <div className={styles.modalComposer}>
                <span className={styles.modalComposerAvatar} aria-hidden="true">
                  {CURRENT_USER.initials}
                </span>
                <div className={styles.modalComposerFields}>
                  <div
                    className={`${styles.modalContentField} ${
                      contentError ? styles.modalContentFieldError : ""
                    }`.trim()}
                  >
                    <textarea
                      name="content"
                      placeholder="Comparte los detalles principales..."
                      rows={4}
                      value={contentValue}
                      onChange={(event) => {
                        const { value } = event.target;
                        setContentValue(value);
                        if (value.trim()) {
                          setContentError(false);
                        }
                      }}
                      aria-invalid={contentError || undefined}
                      className={styles.modalTextarea}
                    ></textarea>
                  </div>
                  <div className={styles.modalFieldFeedback}>
                    {contentError ? (
                      <span className={styles.modalError} role="alert">
                        Describe la noticia. Este campo no puede quedar vacío.
                      </span>
                    ) : (
                      <span className={styles.modalHelper}>Este campo es obligatorio.</span>
                    )}
                  </div>
                  <label className={styles.modalTopicRow}>
                    <span className={styles.modalTopicIcon} aria-hidden="true">
                      <i className="fa-solid fa-tag"></i>
                    </span>
                    <span className={styles.modalTopicText}>Temática</span>
                    <input
                      type="text"
                      name="topic"
                      value={topicValue}
                      onChange={(event) => setTopicValue(event.target.value)}
                      placeholder="Añade la temática (Ej. Política, Deportes, Tecnología)"
                      className={styles.modalTopicInput}
                    />
                  </label>
                  {isAddingLink ? (
                    <div className={styles.linkForm}>
                      <input
                        type="url"
                        value={linkValue}
                        onChange={(event) => setLinkValue(event.target.value)}
                        placeholder="Pega aquí el enlace..."
                        required
                      />
                      <div className={styles.linkActions}>
                        <button type="button" onClick={handleToggleLinkInput}>
                          Cancelar
                        </button>
                        <button type="button" onClick={handleAddLink}>
                          Añadir
                        </button>
                      </div>
                    </div>
                  ) : null}
                  {mediaItems.length > 0 || linkItems.length > 0 ? (
                    <ul className={styles.attachmentList}>
                      {mediaItems.map((item) => (
                        <li key={item.id} className={styles.attachmentItem}>
                          <div className={styles.attachmentPreview}>
                            {item.type === "video" ? (
                              <video
                                src={item.previewUrl}
                                className={styles.attachmentVideo}
                                controls
                              />
                            ) : (
                              <img
                                src={item.previewUrl}
                                alt={item.name}
                                className={styles.attachmentImage}
                              />
                            )}
                          </div>
                          <div className={styles.attachmentInfo}>
                            <span className={styles.attachmentText}>{item.name}</span>
                            <span className={styles.attachmentMeta}>
                              {item.type === "video" ? "Vídeo" : "Imagen"}
                            </span>
                          </div>
                          <button
                            type="button"
                            className={styles.attachmentRemove}
                            onClick={() => handleRemoveAttachment("media", item.id)}
                            aria-label="Quitar archivo"
                          >
                            <i className="fa-solid fa-xmark" aria-hidden="true"></i>
                          </button>
                        </li>
                      ))}
                      {linkItems.map((item) => (
                        <li key={item.id} className={styles.attachmentItem}>
                          <span className={styles.attachmentIcon}>
                            <i className="fa-solid fa-link" aria-hidden="true"></i>
                          </span>
                          <a
                            href={item.url}
                            className={styles.attachmentLink}
                            target="_blank"
                            rel="noopener noreferrer"
                          >
                            {item.url}
                          </a>
                          <button
                            type="button"
                            className={styles.attachmentRemove}
                            onClick={() => handleRemoveAttachment("links", item.id)}
                            aria-label="Quitar enlace"
                          >
                            <i className="fa-solid fa-xmark" aria-hidden="true"></i>
                          </button>
                        </li>
                      ))}
                    </ul>
                  ) : null}
                </div>
              </div>
              <div className={styles.modalHints}>
                <span className={styles.modalHelper}>
                  Añade al menos un recurso multimedia o un enlace.
                </span>
                {attachmentError ? (
                  <span className={styles.modalError} role="alert">
                    Añade al menos un recurso multimedia o un enlace. Este campo no puede quedar vacío.
                  </span>
                ) : null}
              </div>
              <div className={styles.modalFooter}>
                <div className={styles.modalToolbar}>
                  <button
                    type="button"
                    className={styles.attachmentButton}
                    onClick={handleAddMediaClick}
                    title="Añadir imagen o vídeo"
                    aria-label="Añadir imagen o vídeo"
                  >
                    <i className="fa-regular fa-image" aria-hidden="true"></i>
                  </button>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*,video/*"
                    multiple
                    className={styles.hiddenInput}
                    onChange={handleFilesSelected}
                    tabIndex={-1}
                  />
                  <button
                    type="button"
                    className={styles.attachmentButton}
                    onClick={handleToggleLinkInput}
                    title="Añadir enlace"
                    aria-label="Añadir enlace"
                    aria-pressed={isAddingLink}
                  >
                    <i className="fa-solid fa-link" aria-hidden="true"></i>
                  </button>
                </div>
                <div className={styles.modalActions}>
                  <button
                    type="button"
                    className={`${styles.modalAction} ${styles.modalCancel}`}
                    onClick={handleCloseModal}
                    disabled={isPublishingPost}
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    className={`${styles.modalAction} ${styles.modalPublish}`}
                    disabled={!canPublish || isPublishingPost}
                    aria-disabled={!canPublish || isPublishingPost}
                  >
                    {isPublishingPost ? "Publicando..." : "Publicar"}
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      ) : null}
    </div>
  );
}
