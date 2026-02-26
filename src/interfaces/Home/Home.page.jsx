import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import styles from "./Home.module.css";
import layoutStyles from "../../shared/styles/AppLayout.module.css";
import threeColumnStyles from "../../shared/styles/ThreeColumnLayout.module.css";
import { FEED_ITEM_TYPE, FeedItemList, PostDetailPanel } from "../../components/feeds";
import AsideSearch from "../../components/aside/AsideSearch";
import FeaturedSourcesPanel from "../../components/aside/FeaturedSourcesPanel";
import { TrendPanel } from "../../components/aside/TrendPanel";
import NewsComposerModal from "../../components/composer/NewsComposerModal";
import EntityFilterBar from "../../components/feeds/EntityFilterBar";
import ContextNoticeBar from "../../components/feeds/ContextNoticeBar";
import { formatRelativeTime } from "../../shared/utils/date";
import useParallelAsideScroll from "../../shared/utils/useParallelAsideScroll";
import { useScrollRestore } from "../../shared/hooks/useScrollRestore";
import useProfileNavigation from "../../shared/hooks/useProfileNavigation";
import useRememberState from "../../shared/hooks/useRememberState";
import useDetailSelection from "../../shared/hooks/useDetailSelection";
import useComposerState from "../../shared/hooks/useComposerState";
import { usePostInteraction } from "../../shared/contexts/PostInteractionContext";
import { useAppShell } from "../../shared/contexts/AppShellContext";
import { useViewStateScope } from "../../shared/contexts/ViewStateScopeContext";
import { PostProfileProvider } from "../../shared/contexts/PostProfileContext";
import { SidebarActionsProvider } from "../../shared/contexts/SidebarActionsContext";
import {
  createPost,
  createPostComment,
  listPosts,
} from "./home.api";
import { NavigationSidebar } from "../../components/navigation/NavigationSidebar";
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
  shouldOpenComposer = false,
  onComposerIntentHandled,
  onComposerClosed,
  initialScrollTop,
  initialSelectedPostId,
  onRememberState,
  renderOnlyComposer = false,
  composerPresetPost = null,
  composerForumContext = null,
} = {}) {
  const viewStateScope = useViewStateScope();
  const resolvedInitialScrollTop =
    initialScrollTop ?? viewStateScope?.initialScrollTop ?? 0;
  const resolvedInitialSelectedPostId =
    initialSelectedPostId ?? viewStateScope?.initialSelectedPostId ?? null;
  const resolvedRememberState =
    onRememberState ?? viewStateScope?.onRememberState;
  const {
    onNavigateSection,
    onLogout,
    onOpenProfile,
    onSubmitGlobalSearch,
  } = useAppShell();

  const [postCollection, setPostCollection] = useState([]);
  const [isLoadingPosts, setIsLoadingPosts] = useState(true);
  const [postsError, setPostsError] = useState(null);
  const [timeReference, setTimeReference] = useState(() => Date.now());
  const {
    selectedId: selectedPostId,
    setSelectedId: setSelectedPostId,
    detailConversationMode,
    openDetail,
    openDiscussion,
    closeDetail,
  } = useDetailSelection({ initialSelectedId: resolvedInitialSelectedPostId });
  const { registerInteractionHandlers } = usePostInteraction();
  const topExploreTrends = useMemo(() => getExploreParaTiTopTrends(), []);
  const [activeSubscriptionId, setActiveSubscriptionId] = useState(null);
  // Referencia al contenedor desplazable principal para recordar la posición de lectura.
  const scrollContainerRef = useRef(null);
  const asideRef = useRef(null);
  const { rememberState: rememberHomeHook, latestScrollTopRef } = useScrollRestore({
    scrollContainerRef,
    initialScrollTop: resolvedInitialScrollTop,
    isDetailOpen: !!selectedPostId,
  });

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

  // initialScrollTop is handled by `useScrollRestore`.

  // Construye un snapshot reutilizable de la posición y permite almacenarlo en la app.
  const { remember: rememberHomeState } = useRememberState({
    rememberState: rememberHomeHook,
    onRememberState: resolvedRememberState,
    getBasePayload: () => ({
      selectedPostId,
    }),
  });

  useEffect(() => {
    if (resolvedInitialSelectedPostId == null) return;
    setSelectedPostId((current) =>
      current == null ? resolvedInitialSelectedPostId : current
    );
  }, [resolvedInitialSelectedPostId, setSelectedPostId]);

  // Centraliza la navegación hacia la vista de perfil conservando la posición actual.
  const handleProfileOpen = useProfileNavigation({
    onOpenProfile,
    rememberState: rememberHomeState,
    originView: "home",
    originSection: "Inicio",
  });

  // Cuando la página se usa únicamente como anfitrión del modal global evitamos
  // renderizar la parrilla completa para mantener visible la sección de origen.
  const shouldRenderFullLayout = !renderOnlyComposer;

  useEffect(() => {
    if (!shouldRenderFullLayout) {
      return undefined;
    }

    return registerInteractionHandlers({
      openPostDetail: (post, options = {}) => {
        if (!post?.id) return;
        rememberHomeState();
        openDetail(post.id, options);
      },
    });
  }, [openDetail, registerInteractionHandlers, rememberHomeState, shouldRenderFullLayout]);

  // `useScrollRestore` observes scroll and updates its refs; no manual listener needed here.

  // Scroll restoration is handled by `useScrollRestore` hook (it performs layout restore when needed).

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
    if (label === "Foros") {
      onNavigateSection?.(label, { initialActiveTab: "mis-foros" });
      return;
    }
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

  const {
    isOpen: isModalOpen,
    presetPost: activeComposerPreset,
    openComposer,
    openComposerWithPreset,
    closeComposer,
    publishComposer,
  } = useComposerState({
    shouldOpen: shouldOpenComposer,
    presetPost: composerPresetPost,
    onIntentHandled: onComposerIntentHandled,
    onClosed: onComposerClosed,
    onPublish: handlePublishNews,
  });

  const handleOpenModal = () => {
    openComposer();
  };

  const handleEditPost = useCallback((postToEdit) => {
    if (!postToEdit) {
      return;
    }
    openComposerWithPreset(postToEdit);
  }, [openComposerWithPreset]);

  const handleCloseModal = (options = {}) => {
    closeComposer(options);
  };

  const handleOpenDiscussionShortcut = (post) => {
    rememberHomeState();
    openDiscussion(post?.id ?? null);
  };

  const handleClosePostDetail = () => {
    closeDetail();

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
    <SidebarActionsProvider
      value={{
        onNavigate: handleNavClick,
        onAddNews: handleOpenModal,
        onLogout: handleLogout,
      }}
    >
      <PostProfileProvider onOpenProfile={handleProfileOpen}>
        <div className={`${layoutStyles.page} ${styles.homePage}`}>
      <div className={`${layoutStyles.layout} ${styles.homeLayout}`}>
        <NavigationSidebar
          className={layoutStyles.sidebarRail}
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
                    <EntityFilterBar
                      items={subscriptions}
                      activeId={activeSubscriptionId}
                      onToggle={handleToggleSubscription}
                      actionLabel="Siguiendo"
                      actionIcon="fa-solid fa-user-check"
                      onAction={handleOpenSubscriptionsPanel}
                      emptyLabel="Aún no sigues a ningún medio."
                    />
                    {activeSubscription ? (
                      <ContextNoticeBar
                        text={
                          <>
                            Mostrando noticias de <strong>{activeSubscription.displayName}</strong>.
                          </>
                        }
                        actionLabel="Quitar filtro"
                        actionAriaLabel="Quitar filtro de noticias"
                        onAction={() => handleToggleSubscription(activeSubscription.id)}
                      />
                    ) : null}
                    <FeedItemList
                      type={FEED_ITEM_TYPE.post}
                      items={timelinePosts}
                      isLoading={isLoadingPosts}
                      error={postsError}
                      loadingMessage="Cargando noticias..."
                      emptyMessage={
                        activeSubscription
                          ? "No hay noticias recientes de esta suscripción."
                          : "Aún no hay noticias disponibles."
                      }
                      onOpenDiscussion={handleOpenDiscussionShortcut}
                      onEditPost={handleEditPost}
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
      </PostProfileProvider>
    </SidebarActionsProvider>
  ) : null;

  const composerModal = (
    <NewsComposerModal
      isOpen={isModalOpen}
      onClose={handleCloseModal}
      onPublish={publishComposer}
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
