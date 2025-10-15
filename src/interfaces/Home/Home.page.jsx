import { useEffect, useMemo, useRef, useState } from "react";

import { NavigationSidebar } from "../../components/NavigationSidebar";
import { Post } from "../../components/Post";
import { formatRelativeTime } from "../../shared/utils/date";
import {
  CURRENT_USER,
  HOME_BULLETINS,
  HOME_SOURCES,
  HOME_TRENDS,
} from "./Home.data";
import {
  createPost,
  createPostComment,
  listPosts,
} from "./home.api";

function SubscriptionBar({ items, activeId, onToggle, onOpenAll }) {
  if (!items?.length) {
    return (
      <div className="flex w-full items-center justify-between rounded-2xl border border-slate-800/60 bg-slate-900/40 px-4 py-3 text-slate-300">
        <span className="text-sm">Aún no sigues a ningún medio.</span>
        <button
          type="button"
          className="btn btn-sm btn-outline-light"
          onClick={onOpenAll}
        >
          Ver todos
        </button>
      </div>
    );
  }

  return (
    <div className="flex flex-wrap gap-3">
      {items.map((item) => {
        const isActive = activeId === item.id;
        return (
          <button
            key={item.id}
            type="button"
            className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-semibold transition ${
              isActive
                ? "border-brand-primary/70 bg-brand-primary/20 text-brand-primary"
                : "border-slate-700 bg-slate-900/60 text-slate-200 hover:border-brand-primary/40 hover:text-brand-primary"
            }`}
            onClick={() => onToggle?.(item.id)}
            aria-pressed={isActive}
          >
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-brand-primary/20 text-xs font-semibold uppercase text-brand-primary">
              {item.initials}
            </span>
            <span className="truncate">{item.displayName}</span>
          </button>
        );
      })}
      <button
        type="button"
        className="inline-flex items-center gap-2 rounded-full border border-dashed border-slate-700 px-4 py-2 text-sm font-semibold text-slate-300 transition hover:border-brand-primary/50 hover:text-brand-primary"
        onClick={onOpenAll}
      >
        <i className="fa-solid fa-users" aria-hidden="true"></i>
        Ver todos
      </button>
    </div>
  );
}

function InsightCard({ title, actionLabel, onAction, children }) {
  return (
    <section className="flex flex-col gap-5 rounded-3xl border border-slate-800/60 bg-slate-900/50 p-6 shadow-brand-card">
      <header className="flex items-center justify-between gap-4">
        <h3 className="m-0 text-lg font-semibold text-white">{title}</h3>
        {actionLabel ? (
          <button
            type="button"
            className="inline-flex items-center gap-2 text-sm font-semibold text-brand-primary transition hover:text-brand-primary-dark"
            onClick={onAction}
          >
            {actionLabel}
            <i className="fa-solid fa-arrow-up-right-from-square text-xs" aria-hidden="true"></i>
          </button>
        ) : null}
      </header>
      {children}
    </section>
  );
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
  const [contentValue, setContentValue] = useState("");
  const [topicValue, setTopicValue] = useState("");
  const [mediaItems, setMediaItems] = useState([]);
  const [linkItems, setLinkItems] = useState([]);
  const [linkValue, setLinkValue] = useState("");
  const [isPublishingPost, setIsPublishingPost] = useState(false);
  const [activeSubscriptionId, setActiveSubscriptionId] = useState(null);
  const [activeCommentsPostId, setActiveCommentsPostId] = useState(null);
  const [commentDrafts, setCommentDrafts] = useState({});
  const [isCommentSubmittingId, setCommentSubmittingId] = useState(null);

  const composerCardRef = useRef(null);
  const fileInputRef = useRef(null);

  useEffect(() => {
    let isMounted = true;

    async function loadPosts() {
      setIsLoadingPosts(true);
      setPostsError(null);
      try {
        const data = await listPosts();
        if (!isMounted) return;
        setPostCollection(data);
        setTimeReference(Date.now());
      } catch (error) {
        if (!isMounted) return;
        console.error("Error al cargar las noticias", error);
        setPostsError(
          "No se pudieron cargar las noticias. Inténtalo de nuevo más tarde."
        );
      } finally {
        if (isMounted) {
          setIsLoadingPosts(false);
        }
      }
    }

    loadPosts();

    return () => {
      isMounted = false;
    };
  }, []);

  useEffect(() => {
    if (shouldOpenComposer && composerCardRef.current) {
      composerCardRef.current.scrollIntoView({ behavior: "smooth", block: "start" });
      onComposerIntentHandled?.();
    }
  }, [shouldOpenComposer, onComposerIntentHandled]);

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

  const posts = useMemo(
    () =>
      postCollection.map((post) => ({
        ...post,
        time: formatRelativeTime(post.postedAt, { now: timeReference }),
        comments: (post.comments ?? []).map((comment) => ({
          ...comment,
          time: formatRelativeTime(comment.postedAt, { now: timeReference }),
        })),
      })),
    [postCollection, timeReference]
  );

  const filteredPosts = useMemo(() => {
    if (!activeSubscriptionId) {
      return posts;
    }

    return posts.filter((post) => {
      const key = post.handle ?? post.displayName ?? post.id;
      return key === activeSubscriptionId;
    });
  }, [posts, activeSubscriptionId]);

  const handleNavigateSection = (label) => {
    if (label === "Inicio" || label === "Explorar") {
      onNavigateSection?.(label);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    onLogout?.();
  };

  const handleToggleSubscription = (subscriptionId) => {
    setActiveSubscriptionId((current) =>
      current === subscriptionId ? null : subscriptionId
    );
  };

  const handleAddMediaClick = () => {
    fileInputRef.current?.click();
  };

  const handleFilesSelected = (event) => {
    const files = Array.from(event.target.files || []);
    if (!files.length) return;

    const acceptedFiles = files.filter((file) =>
      file.type.startsWith("image/") || file.type.startsWith("video/")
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
  };

  const handleRemoveMedia = (id) => {
    setMediaItems((previous) => {
      const removed = previous.find((item) => item.id === id);
      if (removed?.previewUrl) {
        URL.revokeObjectURL(removed.previewUrl);
      }
      return previous.filter((item) => item.id !== id);
    });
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
  };

  const handleRemoveLink = (id) => {
    setLinkItems((previous) => previous.filter((item) => item.id !== id));
  };

  const resetComposer = () => {
    setContentValue("");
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
    setLinkValue("");
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleSubmitPost = async (event) => {
    event.preventDefault();

    const content = contentValue.trim();
    if (!content) {
      return;
    }

    setIsPublishingPost(true);

    const payload = {
      topic: topicValue.trim() || null,
      text: content,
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
      resetComposer();
    } catch (error) {
      console.error("Error al publicar la noticia", error);
    } finally {
      setIsPublishingPost(false);
    }
  };

  const handleToggleComments = (postId) => {
    setActiveCommentsPostId((current) => (current === postId ? null : postId));
  };

  const handleCommentDraftChange = (postId, value) => {
    setCommentDrafts((previous) => ({ ...previous, [postId]: value }));
  };

  const handleCommentSubmit = async (post, value) => {
    const trimmed = (value ?? "").trim();
    if (!trimmed || !post?.id) {
      return;
    }

    setCommentSubmittingId(post.id);

    try {
      const newComment = await createPostComment(post.id, { text: trimmed });
      setPostCollection((previous) =>
        previous.map((entry) =>
          entry.id === post.id
            ? {
                ...entry,
                comments: [...(entry.comments ?? []), newComment],
                stats: entry.stats
                  ? { ...entry.stats, replies: (entry.stats.replies ?? 0) + 1 }
                  : entry.stats,
              }
            : entry
        )
      );
      setTimeReference(Date.now());
      setCommentDrafts((previous) => ({ ...previous, [post.id]: "" }));
    } catch (error) {
      console.error("Error al enviar el comentario", error);
    } finally {
      setCommentSubmittingId(null);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <div className="mx-auto flex w-full max-w-7xl flex-col gap-8 px-4 py-10 lg:flex-row">
        <div className="lg:w-80">
          <div className="sticky top-8 hidden lg:block">
            <NavigationSidebar
              activeSection={activeSection}
              onNavigate={handleNavigateSection}
              onAddNews={() => composerCardRef.current?.scrollIntoView({ behavior: "smooth", block: "start" })}
              onLogout={handleLogout}
            />
          </div>
        </div>

        <main className="flex-1 space-y-8">
          <header className="flex flex-col gap-3 rounded-3xl border border-slate-800/60 bg-slate-900/40 p-6 shadow-brand-card">
            <div className="flex items-center gap-4">
              <span className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-brand-primary text-lg font-semibold uppercase text-white shadow-lg shadow-brand-primary/40">
                {CURRENT_USER.initials}
              </span>
              <div>
                <p className="text-sm text-slate-400">Bienvenido de vuelta</p>
                <h1 className="text-2xl font-bold text-white">{CURRENT_USER.displayName}</h1>
              </div>
            </div>
            <div className="flex flex-col gap-2 text-sm text-slate-300">
              <p>
                Explora las tendencias, gestiona tus fuentes y publica nuevas
                noticias para tu comunidad.
              </p>
              <SubscriptionBar
                items={subscriptions.slice(0, 4)}
                activeId={activeSubscriptionId}
                onToggle={handleToggleSubscription}
                onOpenAll={() => console.info("Abrir listado completo de seguidos")}
              />
            </div>
          </header>

          <section
            ref={composerCardRef}
            className="rounded-3xl border border-slate-800/60 bg-slate-900/50 p-6 shadow-brand-card"
          >
            <header className="mb-4 flex items-center justify-between gap-3">
              <div>
                <h2 className="text-xl font-semibold text-white">Crear noticia</h2>
                <p className="text-sm text-slate-400">
                  Comparte actualizaciones, enlaces y recursos con tu audiencia.
                </p>
              </div>
              <button
                type="button"
                className="btn btn-outline-light"
                onClick={() => handleNavigateSection("Explorar")}
              >
                Explorar
              </button>
            </header>

            <form className="space-y-4" onSubmit={handleSubmitPost}>
              <div className="grid gap-4 md:grid-cols-2">
                <label className="flex flex-col gap-2 text-sm text-slate-200">
                  Tema (opcional)
                  <input
                    type="text"
                    value={topicValue}
                    onChange={(event) => setTopicValue(event.target.value)}
                    className="rounded-2xl border border-slate-800/70 bg-slate-950/60 px-4 py-2 text-sm text-slate-100 placeholder:text-slate-500 focus:border-brand-primary focus:outline-none focus:ring-2 focus:ring-brand-primary/60"
                    placeholder="Clima, economía, política..."
                  />
                </label>
                <label className="flex flex-col gap-2 text-sm text-slate-200 md:col-span-2">
                  Contenido
                  <textarea
                    value={contentValue}
                    onChange={(event) => setContentValue(event.target.value)}
                    className="min-h-[140px] rounded-2xl border border-slate-800/70 bg-slate-950/60 px-4 py-3 text-sm text-slate-100 placeholder:text-slate-500 focus:border-brand-primary focus:outline-none focus:ring-2 focus:ring-brand-primary/60"
                    placeholder="Escribe tu noticia con contexto, datos o enlaces relevantes"
                  ></textarea>
                </label>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*,video/*"
                  multiple
                  className="hidden"
                  onChange={handleFilesSelected}
                />
                <button
                  type="button"
                  className="btn btn-outline-light btn-sm"
                  onClick={handleAddMediaClick}
                >
                  <i className="fa-solid fa-paperclip me-2" aria-hidden="true"></i>
                  Adjuntar multimedia
                </button>
                <div className="flex items-center gap-2">
                  <input
                    type="url"
                    value={linkValue}
                    onChange={(event) => setLinkValue(event.target.value)}
                    placeholder="https://"
                    className="w-56 rounded-2xl border border-slate-800/70 bg-slate-950/60 px-3 py-2 text-sm text-slate-100 placeholder:text-slate-500 focus:border-brand-primary focus:outline-none focus:ring-2 focus:ring-brand-primary/60"
                  />
                  <button
                    type="button"
                    className="btn btn-sm btn-primary"
                    onClick={handleAddLink}
                    disabled={!linkValue.trim()}
                  >
                    Añadir enlace
                  </button>
                </div>
              </div>

              {(mediaItems.length > 0 || linkItems.length > 0) && (
                <div className="rounded-2xl border border-slate-800/60 bg-slate-950/40 p-4">
                  <h3 className="mb-3 text-sm font-semibold uppercase tracking-wide text-slate-400">
                    Adjuntos
                  </h3>
                  <div className="flex flex-wrap gap-3">
                    {mediaItems.map((item) => (
                      <div
                        key={item.id}
                        className="flex items-center gap-3 rounded-2xl border border-slate-800/60 bg-slate-900/50 px-3 py-2 text-sm"
                      >
                        <i
                          className={`$ {
                            item.type === "video"
                              ? "fa-solid fa-video"
                              : "fa-solid fa-image"
                          } text-brand-primary`}
                          aria-hidden="true"
                        ></i>
                        <span className="max-w-[160px] truncate text-slate-200">
                          {item.name}
                        </span>
                        <button
                          type="button"
                          className="btn-close btn-close-white"
                          aria-label="Eliminar adjunto"
                          onClick={() => handleRemoveMedia(item.id)}
                        ></button>
                      </div>
                    ))}
                    {linkItems.map((item) => (
                      <div
                        key={item.id}
                        className="flex items-center gap-3 rounded-2xl border border-slate-800/60 bg-slate-900/50 px-3 py-2 text-sm"
                      >
                        <i className="fa-solid fa-link text-brand-primary" aria-hidden="true"></i>
                        <a
                          href={item.url}
                          className="max-w-[180px] truncate text-brand-primary"
                          target="_blank"
                          rel="noreferrer"
                        >
                          {item.url}
                        </a>
                        <button
                          type="button"
                          className="btn-close btn-close-white"
                          aria-label="Eliminar enlace"
                          onClick={() => handleRemoveLink(item.id)}
                        ></button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="flex items-center justify-end gap-3">
                <button
                  type="button"
                  className="btn btn-outline-light"
                  onClick={resetComposer}
                  disabled={
                    !contentValue.trim() &&
                    !topicValue.trim() &&
                    mediaItems.length === 0 &&
                    linkItems.length === 0
                  }
                >
                  Limpiar
                </button>
                <button
                  type="submit"
                  className="btn btn-primary"
                  disabled={isPublishingPost || !contentValue.trim()}
                >
                  {isPublishingPost ? "Publicando..." : "Publicar noticia"}
                </button>
              </div>
            </form>
          </section>

          <section className="space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-semibold text-white">Últimas noticias</h2>
              {activeSubscriptionId ? (
                <button
                  type="button"
                  className="btn btn-sm btn-outline-light"
                  onClick={() => setActiveSubscriptionId(null)}
                >
                  Ver todo
                </button>
              ) : null}
            </div>

            {isLoadingPosts ? (
              <div className="space-y-4">
                {Array.from({ length: 3 }).map((_, index) => (
                  <div
                    key={index}
                    className="h-48 animate-pulse rounded-3xl bg-slate-900/40"
                  ></div>
                ))}
              </div>
            ) : postsError ? (
              <div className="rounded-3xl border border-red-500/40 bg-red-500/10 p-6 text-sm text-red-200">
                {postsError}
              </div>
            ) : filteredPosts.length ? (
              filteredPosts.map((post) => {
                const commentValue = commentDrafts[post.id] ?? "";
                const showComments = activeCommentsPostId === post.id;
                return (
                  <Post
                    key={post.id}
                    post={post}
                    showComments={showComments}
                    onOpenReply={() => {
                      handleToggleComments(post.id);
                    }}
                    inlineCommentValue={commentValue}
                    onInlineCommentChange={(value) =>
                      handleCommentDraftChange(post.id, value)
                    }
                    onInlineCommentSubmit={(value, currentPost) =>
                      handleCommentSubmit(currentPost ?? post, value)
                    }
                    isInlineCommentSubmitting={isCommentSubmittingId === post.id}
                  />
                );
              })
            ) : (
              <p className="rounded-3xl border border-slate-800/60 bg-slate-900/40 p-6 text-center text-sm text-slate-400">
                No hay noticias para mostrar con los filtros actuales.
              </p>
            )}
          </section>
        </main>

        <aside className="flex w-full flex-col gap-6 lg:w-80">
          <div className="sticky top-8 space-y-6">
            <InsightCard title="Tendencias globales" actionLabel="Ver todo">
              <ul className="space-y-4">
                {HOME_TRENDS.map((trend) => (
                  <li key={trend.id} className="flex flex-col gap-1 text-sm text-slate-300">
                    <span className="text-xs uppercase tracking-wide text-slate-500">
                      {trend.category}
                    </span>
                    <span className="text-base font-semibold text-white">
                      {trend.topic}
                    </span>
                    <span>{trend.meta}</span>
                  </li>
                ))}
              </ul>
            </InsightCard>

            <InsightCard title="Fuentes sugeridas" actionLabel="Explorar">
              <ul className="space-y-3">
                {HOME_SOURCES.map((source) => (
                  <li key={source.id} className="flex items-center gap-3">
                    <span className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-brand-primary/20 text-sm font-semibold uppercase text-brand-primary">
                      {source.initials}
                    </span>
                    <div className="flex-1">
                      <p className="m-0 text-sm font-semibold text-white">
                        {source.displayName}
                      </p>
                      <p className="m-0 text-xs text-slate-400">{source.handle}</p>
                    </div>
                    <button type="button" className="btn btn-sm btn-outline-light">
                      Seguir
                    </button>
                  </li>
                ))}
              </ul>
            </InsightCard>

            <InsightCard title="Boletines destacados" actionLabel="Gestionar">
              <ul className="space-y-3">
                {HOME_BULLETINS.map((bulletin) => (
                  <li
                    key={bulletin.id}
                    className="rounded-2xl border border-slate-800/60 bg-slate-900/40 px-4 py-3 text-sm text-slate-200"
                  >
                    <p className="m-0 font-semibold text-white">{bulletin.title}</p>
                    <p className="m-0 text-xs text-slate-400">{bulletin.meta}</p>
                  </li>
                ))}
              </ul>
            </InsightCard>
          </div>
        </aside>
      </div>
    </div>
  );
}
