import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import styles from "./Home.module.css";
import layoutStyles from "../../shared/styles/AppLayout.module.css";
import threeColumnStyles from "../../shared/styles/ThreeColumnLayout.module.css";
import avatarIndicatorStyles from "../../shared/styles/AvatarPresenceIndicator.module.css";
import { PostList } from "../../components/PostList";
import { PostDetailPanel } from "../../components/PostDetailPanel";
import AsideSearch from "../../components/AsideSearch";
import FeaturedSourcesPanel from "../../components/FeaturedSourcesPanel";
import { TrendPanel } from "../../components/TrendPanel";
import NewsComposerModal from "../../components/NewsComposerModal";
import { formatRelativeTime } from "../../shared/utils/date";
import useParallelAsideScroll from "../../shared/utils/useParallelAsideScroll";
import {
  createPost,
  createPostComment,
  listPosts,
} from "./home.api";
import { NavigationSidebar } from "../../components/NavigationSidebar";
import {
  CURRENT_USER,
  HOME_SOURCES,
} from "./Home.data";
import { FOLLOWING_PROFILES } from "../../shared/data/following";
import {
  CURRENT_PROFILE_HANDLE,
  getProfileByHandle,
  normalizeProfileHandle,
} from "../../shared/data/profiles";
import { getExploreParaTiTopTrends } from "../../shared/data/explore";
import { LIMITS } from "../../shared/config/constants";
import {
  getForosByMemberHandle,
  publishForoDraftOpinion,
  publishForoDraftPublication,
} from "../Foros/Foros.data";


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
          <i className="fa-solid fa-user-check" aria-hidden="true"></i>
          <span>Siguiendo</span>
        </button>
      </div>
    );
  }

  return (
    <div className={styles.subscriptionBar}>
      <div className={styles.subscriptionScroll}>
        {items.map((item) => {
          const isActive = item.id === activeId;
          const avatarStyle = item.avatarColor
            ? { "--avatar-color": item.avatarColor }
            : undefined;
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
              <span
                className={`${avatarIndicatorStyles.wrapper} ${styles.subscriptionAvatarWrapper}`.trim()}
                style={avatarStyle}
              >
                <span className={styles.subscriptionAvatar} aria-hidden="true">
                  {item.initials}
                </span>
                {item.hasUnseenContent ? (
                  <>
                    <span
                      className={avatarIndicatorStyles.indicator}
                      aria-hidden="true"
                    ></span>
                    <span className={avatarIndicatorStyles.visuallyHidden}>
                      {`${item.displayName} tiene publicaciones nuevas`}
                    </span>
                  </>
                ) : null}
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
        <i className="fa-solid fa-user-check" aria-hidden="true"></i>
        <span>Siguiendo</span>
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
  onComposerClosed,
  initialScrollTop = 0,
  initialSelectedPostId = null,
  onRememberState,
  onOpenProfile,
  isProfileNavActive = false,
  onSubmitGlobalSearch,
  renderOnlyComposer = false,
  composerPresetPost = null,
  composerForumContext = null,
} = {}) {
  const [postCollection, setPostCollection] = useState([]);
  const [isLoadingPosts, setIsLoadingPosts] = useState(true);
  const [postsError, setPostsError] = useState(null);
  const [timeReference, setTimeReference] = useState(() => Date.now());
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [activeComposerPreset, setActiveComposerPreset] = useState(null);
  const [selectedPostId, setSelectedPostId] = useState(initialSelectedPostId);
  const [detailConversationMode, setDetailConversationMode] = useState("comentarios");
  const topExploreTrends = useMemo(() => getExploreParaTiTopTrends(), []);
  const [activeSubscriptionId, setActiveSubscriptionId] = useState(null);
  // Referencia al contenedor desplazable principal para recordar la posición de lectura.
  const scrollContainerRef = useRef(null);
  const asideRef = useRef(null);
  const latestScrollTopRef = useRef(initialScrollTop);
  const didRestoreInitialScrollRef = useRef(false);
  const pendingInitialScrollTopRef = useRef(initialScrollTop ?? 0);

  useParallelAsideScroll({ asideRef, scrollContainerRef });

  const posts = useMemo(
    () => postCollection.map((post) => decoratePost(post, timeReference)),
    [postCollection, timeReference]
  );
  const selectedPost = posts.find((post) => post.id === selectedPostId) ?? null;


  const followingProfileIndex = useMemo(() => {
    const index = new Map();
    FOLLOWING_PROFILES.forEach((profile) => {
      if (profile.handle) {
        index.set(
          normalizeProfileHandle(profile.handle, profile.id),
          profile
        );
      }
      index.set(profile.id, profile);
      if (profile.displayName) {
        index.set(profile.displayName.toLowerCase(), profile);
      }
    });
    return index;
  }, []);

  const subscriptions = useMemo(() => {
    const map = new Map();

    postCollection.forEach((entry) => {
      const key = entry.handle ?? entry.displayName ?? entry.id;
      if (!key || map.has(key)) {
        return;
      }

      const initials = entry.initials
        ? entry.initials
        : (entry.displayName ?? entry.handle ?? "Cuenta")
            .replace('@', '')
            .slice(0, 2)
            .toUpperCase();

      const normalizedHandle = entry.handle
        ? normalizeProfileHandle(entry.handle, entry.id)
        : null;
      const datasetProfile =
        (normalizedHandle && followingProfileIndex.get(normalizedHandle)) ||
        followingProfileIndex.get(entry.id) ||
        (entry.displayName
          ? followingProfileIndex.get(entry.displayName.toLowerCase())
          : null);

      map.set(key, {
        id: key,
        displayName: entry.displayName ?? entry.handle ?? "Cuenta",
        handle: entry.handle ?? null,
        initials,
        hasUnseenContent: datasetProfile?.hasUnseenContent ?? false,
        avatarColor: datasetProfile?.avatarColor ?? undefined,
      });
    });

    return Array.from(map.values());
  }, [postCollection, followingProfileIndex]);

  const activeSubscription = useMemo(
    () => subscriptions.find((item) => item.id === activeSubscriptionId) ?? null,
    [subscriptions, activeSubscriptionId]
  );

  const availableForumTargets = useMemo(
    () =>
      getForosByMemberHandle(CURRENT_USER.handle).map((forum) => ({
        id: forum.id,
        title: forum.title,
        bannerUrl: forum.bannerUrl ?? null,
        bannerAlt: forum.bannerAlt ?? forum.title,
      })),
    []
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

  useEffect(() => {
    // Solo capturamos el initialScrollTop mientras NO hayamos restaurado todavía.
    if (didRestoreInitialScrollRef.current) return;

    const next = Number.isFinite(initialScrollTop) ? initialScrollTop : 0;
    pendingInitialScrollTopRef.current = next;
  }, [initialScrollTop]);

  // Construye un snapshot reutilizable de la posición y permite almacenarlo en la app.
  const rememberHomeState = useCallback(
    (overrides = {}) => {
      const node = scrollContainerRef.current;
      const currentScrollTop = node?.scrollTop ?? latestScrollTopRef.current ?? 0;
      const snapshot = {
        scrollTop: currentScrollTop,
        selectedPostId,
        ...overrides,
      };

      latestScrollTopRef.current = currentScrollTop;
      onRememberState?.(snapshot);
      return snapshot;
    },
    [onRememberState, selectedPostId]
  );

  useEffect(() => {
    if (initialSelectedPostId == null) return;
    setSelectedPostId((current) =>
      current == null ? initialSelectedPostId : current
    );
  }, [initialSelectedPostId]);

  // Centraliza la navegación hacia la vista de perfil conservando la posición actual.
  const handleProfileOpen = useCallback(
    (profileData) => {
      if (typeof onOpenProfile !== "function" || !profileData) {
        return;
      }

      const snapshot = rememberHomeState();
      onOpenProfile(profileData, {
        originView: "home",
        originSection: "Inicio",
        stateSnapshot: snapshot,
      });
    },
    [onOpenProfile, rememberHomeState]
  );

  // Cuando la página se usa únicamente como anfitrión del modal global evitamos
  // renderizar la parrilla completa para mantener visible la sección de origen.
  const shouldRenderFullLayout = !renderOnlyComposer;

  // Observa el desplazamiento para mantener el registro siempre actualizado.
  useEffect(() => {
    if (selectedPost) {
      return undefined;
    }

    const node = scrollContainerRef.current;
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

  // Restaura la posición almacenada cada vez que la cronología vuelve a estar visible.
  useLayoutEffect(() => {
    if (!shouldRenderFullLayout || selectedPost) return;
    const node = scrollContainerRef.current;
    if (!node) return;

    // ✅ Solo restauramos una vez por montaje
    if (didRestoreInitialScrollRef.current) return;

    const targetScrollTop = pendingInitialScrollTopRef.current ?? 0;
    const currentScrollTop = node.scrollTop ?? 0;

    if (Math.abs(currentScrollTop - targetScrollTop) <= 1) {
      latestScrollTopRef.current = currentScrollTop;
      didRestoreInitialScrollRef.current = true;
      return;
    }

    const previousBehavior = node.style.scrollBehavior;
    node.style.scrollBehavior = "auto";
    node.scrollTop = targetScrollTop;
    node.style.scrollBehavior = previousBehavior;

    latestScrollTopRef.current = node.scrollTop ?? targetScrollTop;
    didRestoreInitialScrollRef.current = true;
  }, [selectedPost, shouldRenderFullLayout]);

  useEffect(() => {
    if (!shouldRenderFullLayout) {
      return undefined;
    }

    let isActive = true;

    const loadPosts = async () => {
      setIsLoadingPosts(true);
      setPostsError(null);

      try {
        const data = await listPosts();
        if (!isActive) {
          return;
        }

        setPostCollection(data.slice(0, LIMITS.postFeedMaxPosts));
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
  }, [shouldRenderFullLayout]);

  const handleNavClick = (label) => {
    if (!label) {
      return;
    }

    if (label === "Perfil") {
      // Aseguramos que el botón del sidebar siempre carga el perfil autenticado
      // incluyendo la ficha ampliada del registro compartido.
      const currentProfile =
        getProfileByHandle(CURRENT_PROFILE_HANDLE) ?? CURRENT_USER;
      handleProfileOpen(currentProfile);
      return;
    }

    rememberHomeState();
    onNavigateSection?.(label);
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    if (typeof onLogout === "function") {
      onLogout();
    }
  };

  // Reenvía el término introducido en el buscador lateral hacia la navegación
  // global para abrir directamente los resultados en Explorar.
  const handleAsideSearchSubmit = (query) => {
    const snapshot = rememberHomeState();
    onSubmitGlobalSearch?.(query, {
      originView: "home",
      originSection: "Inicio",
      stateSnapshot: snapshot,
    });
  };

  const handleOpenModal = () => {
    setIsModalOpen(true);
  };

  const handleEditPost = useCallback((postToEdit) => {
    if (!postToEdit) {
      return;
    }
    setActiveComposerPreset(postToEdit);
    setIsModalOpen(true);
  }, []);

  useEffect(() => {
    if (shouldOpenComposer) {
      setActiveComposerPreset(composerPresetPost ?? null);
      setIsModalOpen(true);
      onComposerIntentHandled?.();
    }
  }, [shouldOpenComposer, composerPresetPost, onComposerIntentHandled]);

  const handleCloseModal = (options = {}) => {
    setIsModalOpen(false);
    setActiveComposerPreset(null);
    onComposerClosed?.(options);
  };

  const handlePublishNews = async (payload) => {
    const forumVisibility = payload?.forumVisibility ?? null;
    const targetForumIds = Array.isArray(forumVisibility?.forumIds)
      ? forumVisibility.forumIds.filter(Boolean)
      : [];
    const publishOnlyInForum = forumVisibility?.onlyInForum === true;

    if (payload?.mode === "opinion") {
      const createdAt = new Date().toISOString();
      const createdOpinion = {
        id: `draft-opinion-${Date.now()}`,
        displayName: CURRENT_USER.displayName,
        handle: CURRENT_USER.handle,
        initials: CURRENT_USER.initials,
        avatarUrl: CURRENT_USER.avatarUrl,
        avatarColor: CURRENT_USER.avatarColor,
        context: payload?.text ?? "",
        postedAt: createdAt,
        format: payload?.opinion?.type ?? "default",
        status: "active",
        participantCount: 0,
        comments: [],
        stats: {
          replies: 0,
          retweets: 0,
          likes: 0,
          dislikes: 0,
          views: 0,
        },
        media: payload?.media ?? [],
        links: payload?.links ?? [],
      };

      if (targetForumIds.length) {
        targetForumIds.forEach((forumId) => {
          publishForoDraftOpinion({
            forumId,
            opinion: createdOpinion,
            forumOnly: publishOnlyInForum,
          });
        });
        window.dispatchEvent(new CustomEvent("foro-content-published"));
      }

      return createdOpinion;
    }

    const newPost = await createPost(payload);

    if (targetForumIds.length) {
      targetForumIds.forEach((forumId) => {
        publishForoDraftPublication({
          forumId,
          post: newPost,
          forumOnly: publishOnlyInForum,
        });
      });
      window.dispatchEvent(new CustomEvent("foro-content-published"));
    }

    if (!publishOnlyInForum) {
      setPostCollection((previous) => [newPost, ...previous]);
      setTimeReference(Date.now());
    }

    return newPost;
  };

  const handleSelectPost = (post) => {
    rememberHomeState();
    setSelectedPostId(post?.id ?? null);
    setDetailConversationMode("comentarios");
  };

  const handleOpenDiscussionShortcut = (post) => {
    rememberHomeState();
    setSelectedPostId(post?.id ?? null);
    setDetailConversationMode("discursion");
  };

  const handleClosePostDetail = () => {
    setSelectedPostId(null);
    setDetailConversationMode("comentarios");

    requestAnimationFrame(() => {
      const node = scrollContainerRef.current;
      if (node) {
        node.scrollTop = latestScrollTopRef.current ?? 0;
      }
    });
  };

  const handleToggleSubscription = (subscriptionId) => {
    setActiveSubscriptionId((current) =>
      current === subscriptionId ? null : subscriptionId
    );
  };

  const handleOpenSubscriptionsPanel = () => {
    // Conservamos la posición actual antes de navegar para garantizar que al
    // regresar desde "Siguiendo" la portada recupere el mismo punto de lectura.
    rememberHomeState();
    onNavigateSection?.("Siguiendo");
  };

  const handleDetailPostUpdate = useCallback((updatedPost) => {
    if (!updatedPost?.id) {
      return;
    }

    setPostCollection((previous) =>
      previous.map((entry) => (entry.id === updatedPost.id ? updatedPost : entry))
    );
    setTimeReference(Date.now());
  }, []);

  const mainLayout = shouldRenderFullLayout ? (
    <div className={`${layoutStyles.page} ${styles.homePage}`}>
      <div className={`${layoutStyles.layout} ${styles.homeLayout}`}>
        <NavigationSidebar
          className={layoutStyles.sidebarRail}
          activeSection={activeSection}
          // Indicamos si el botón de perfil debe mostrarse activo. Solo ocurre
          // cuando la vista abierta corresponde al perfil de la redacción actual.
          isProfileNavActive={isProfileNavActive}
          onNavigate={handleNavClick}
          onAddNews={handleOpenModal}
          onLogout={handleLogout}
        />

        <div
          ref={scrollContainerRef}
          className={`${layoutStyles.contentRegion} ${threeColumnStyles.threeColumnLayout} ${styles.contentArea}`.trim()}
        >
          <div className={threeColumnStyles.threeColumnMain}>
            <section className={styles.feed} aria-label="Noticias más recientes">
              {selectedPost ? (
                <PostDetailPanel
                  className={styles.feedDetail}
                  post={selectedPost}
                  backButtonAriaLabel="Volver al inicio"
                  onBack={handleClosePostDetail}
                  onCreateComment={createPostComment}
                  onPostUpdate={handleDetailPostUpdate}
                  onEditPost={handleEditPost}
                  onOpenProfile={handleProfileOpen}
                  visibilityRootRef={scrollContainerRef}
                  initialConversationMode={detailConversationMode}
                  autoFocusComposer={detailConversationMode === "discursion"}
                />
              ) : (
                <>
                  {/* Contenedor desplazable original del feed sin cabeceras añadidas. */}
                  <div className={styles.feedTimeline}>
                    <button
                      type="button"
                      className={styles.composerLauncher}
                      onClick={handleOpenModal}
                      aria-label="Abrir compositor de noticias"
                    >
                      {CURRENT_USER?.avatarUrl ? (
                        <img
                          src={CURRENT_USER.avatarUrl}
                          alt={CURRENT_USER.displayName}
                          className={styles.composerLauncherAvatar}
                        />
                      ) : (
                        <span className={styles.composerLauncherAvatar}>
                          {CURRENT_USER?.initials ?? "TU"}
                        </span>
                      )}
                      <span className={styles.composerLauncherText}>
                        ¿Qué está pasando?
                      </span>
                    </button>
                    <SubscriptionBar
                      items={subscriptions}
                      activeId={activeSubscriptionId}
                      onToggle={handleToggleSubscription}
                      onOpenAll={handleOpenSubscriptionsPanel}
                    />
                    {activeSubscription ? (
                      <div className={styles.subscriptionNotice}>
                        <span className={styles.subscriptionNoticeAccent} aria-hidden="true"></span>
                        <span className={styles.subscriptionNoticeText}>
                          Mostrando noticias de <strong>{activeSubscription.displayName}</strong>.
                        </span>
                        <button
                          type="button"
                          className={styles.subscriptionNoticeAction}
                          onClick={() => handleToggleSubscription(activeSubscription.id)}
                          aria-label="Quitar filtro de noticias"
                        >
                          Quitar filtro
                        </button>
                      </div>
                    ) : null}
                    <PostList
                      posts={timelinePosts}
                      isLoading={isLoadingPosts}
                      error={postsError}
                      loadingMessage="Cargando noticias..."
                      emptyMessage={
                        activeSubscription
                          ? "No hay noticias recientes de esta suscripción."
                          : "Aún no hay noticias disponibles."
                      }
                      onSelect={handleSelectPost}
                      onOpenDiscussion={handleOpenDiscussionShortcut}
                      onEditPost={handleEditPost}
                      onOpenProfile={handleProfileOpen}
                    />
                  </div>
              </>
              )}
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
            <AsideSearch
              className={styles.asideSearch}
              onSubmit={handleAsideSearchSubmit}
            />
            <TrendPanel
              title="Tendencias del vecindario"
              titleId="home-trends-title"
              items={topExploreTrends}
              onAction={() => handleNavClick("Explorar")}
            />

            {/* Panel unificado de fuentes destacadas con biografías breves. */}
            <FeaturedSourcesPanel
              title="Fuentes destacadas"
              titleId="home-featured-sources-title"
              items={HOME_SOURCES}
              headerActionLabel="Ver todas"
              onHeaderAction={handleOpenSubscriptionsPanel}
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
  ) : null;

  const composerModal = (
    <NewsComposerModal
      isOpen={isModalOpen}
      onClose={handleCloseModal}
      onPublish={handlePublishNews}
      presetPost={activeComposerPreset}
      currentUser={CURRENT_USER}
      forumContext={composerForumContext}
      availableForums={availableForumTargets}
    />
  );

  return (
    <>
      {mainLayout}
      {composerModal}
    </>
  );
}
