import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import { FEED_ITEM_TYPE } from "../../components/feeds";
import { formatRelativeTime } from "../../shared/utils/date";
import useParallelAsideScroll from "../../shared/utils/useParallelAsideScroll";
import { useScrollRestore } from "../../shared/hooks/useScrollRestore";
import useProfileNavigation from "../../shared/hooks/useProfileNavigation";
import useRememberState from "../../shared/hooks/useRememberState";
import useDetailSelection from "../../shared/hooks/useDetailSelection";
import useComposerState from "../../shared/hooks/useComposerState";
import { usePostInteraction } from "../../shared/contexts/PostInteractionContext";
import {
  createPost,
  createPostComment,
  listPosts,
} from "./home.api";
import {
  CURRENT_USER,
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

export default function useHomeController({
  shouldOpenComposer = false,
  onComposerIntentHandled,
  onComposerClosed,
  initialScrollTop = 0,
  initialSelectedPostId = null,
  onRememberState,
  renderOnlyComposer = false,
  composerPresetPost = null,
  composerForumContext = null,
  onNavigateSection,
  onLogout,
  onOpenProfile,
  onSubmitGlobalSearch,
} = {}) {
  const [postCollection, setPostCollection] = useState([]);
  const [isLoadingPosts, setIsLoadingPosts] = useState(true);
  const [postsError, setPostsError] = useState(null);
  const [timeReference, setTimeReference] = useState(() => Date.now());
  const [activeSubscriptionId, setActiveSubscriptionId] = useState(null);

  const {
    selectedId: selectedPostId,
    setSelectedId: setSelectedPostId,
    detailConversationMode,
    openDetail,
    openDiscussion,
    closeDetail,
  } = useDetailSelection({ initialSelectedId: initialSelectedPostId });

  const { registerInteractionHandlers } = usePostInteraction();
  const topExploreTrends = useMemo(() => getExploreParaTiTopTrends(), []);
  const scrollContainerRef = useRef(null);
  const asideRef = useRef(null);
  const { rememberState: rememberHomeHook, latestScrollTopRef } = useScrollRestore({
    scrollContainerRef,
    initialScrollTop,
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

  const { remember: rememberHomeState } = useRememberState({
    rememberState: rememberHomeHook,
    onRememberState,
    getBasePayload: () => ({
      selectedPostId,
    }),
  });

  useEffect(() => {
    if (initialSelectedPostId == null) return;
    setSelectedPostId((current) =>
      current == null ? initialSelectedPostId : current
    );
  }, [initialSelectedPostId, setSelectedPostId]);

  const handleProfileOpen = useProfileNavigation({
    onOpenProfile,
    rememberState: rememberHomeState,
    originView: "home",
    originSection: "Inicio",
  });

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

  const handleNavClick = useCallback((label) => {
    if (!label) {
      return;
    }

    if (label === "Perfil") {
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
  }, [handleProfileOpen, onNavigateSection, rememberHomeState]);

  const handleLogout = useCallback(() => {
    localStorage.removeItem("token");
    if (typeof onLogout === "function") {
      onLogout();
    }
  }, [onLogout]);

  const handleAsideSearchSubmit = useCallback((query) => {
    const snapshot = rememberHomeState();
    onSubmitGlobalSearch?.(query, {
      originView: "home",
      originSection: "Inicio",
      stateSnapshot: snapshot,
    });
  }, [onSubmitGlobalSearch, rememberHomeState]);

  const handlePublishNews = useCallback(async (payload) => {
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
  }, []);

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

  const handleOpenModal = useCallback(() => {
    openComposer();
  }, [openComposer]);

  const handleEditPost = useCallback((postToEdit) => {
    if (!postToEdit) {
      return;
    }
    openComposerWithPreset(postToEdit);
  }, [openComposerWithPreset]);

  const handleCloseModal = useCallback((options = {}) => {
    closeComposer(options);
  }, [closeComposer]);

  const handleOpenDiscussionShortcut = useCallback((post) => {
    rememberHomeState();
    openDiscussion(post?.id ?? null);
  }, [openDiscussion, rememberHomeState]);

  const handleClosePostDetail = useCallback(() => {
    closeDetail();

    requestAnimationFrame(() => {
      const node = scrollContainerRef.current;
      if (node) {
        node.scrollTop = latestScrollTopRef.current ?? 0;
      }
    });
  }, [closeDetail, latestScrollTopRef]);

  const handleToggleSubscription = useCallback((subscriptionId) => {
    setActiveSubscriptionId((current) =>
      current === subscriptionId ? null : subscriptionId
    );
  }, []);

  const handleOpenSubscriptionsPanel = useCallback(() => {
    rememberHomeState();
    onNavigateSection?.("Siguiendo");
  }, [onNavigateSection, rememberHomeState]);

  const handleDetailPostUpdate = useCallback((updatedPost) => {
    if (!updatedPost?.id) {
      return;
    }

    setPostCollection((previous) =>
      previous.map((entry) => (entry.id === updatedPost.id ? updatedPost : entry))
    );
    setTimeReference(Date.now());
  }, []);

  return {
    shouldRenderFullLayout,
    composerForumContext,
    scrollContainerRef,
    asideRef,
    selectedPost,
    detailConversationMode,
    isLoadingPosts,
    postsError,
    subscriptions,
    activeSubscription,
    activeSubscriptionId,
    timelinePosts,
    topExploreTrends,
    isModalOpen,
    activeComposerPreset,
    availableForumTargets,
    feedItemType: FEED_ITEM_TYPE.post,
    createPostComment,
    handleNavClick,
    handleOpenModal,
    handleLogout,
    handleClosePostDetail,
    handleDetailPostUpdate,
    handleEditPost,
    handleToggleSubscription,
    handleOpenSubscriptionsPanel,
    handleOpenDiscussionShortcut,
    handleAsideSearchSubmit,
    handleCloseModal,
    publishComposer,
    handleProfileOpen,
  };
}
