import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import { FEED_ITEM_TYPE } from "../../components/feeds";
import useParallelAsideScroll from "../../shared/utils/useParallelAsideScroll";
import { useScrollRestore } from "../../shared/hooks/useScrollRestore";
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
import {
  buildFollowingProfileIndex,
  buildSubscriptions,
  decoratePost,
  filterTimelinePosts,
} from "./Home.selectors";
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
import { publishHomeComposerDraft } from "./home.publish";
import {
  navigateWithHomeSnapshot,
  openProfileFromHome,
} from "./Home.navigation";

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

  const followingProfileIndex = useMemo(
    () => buildFollowingProfileIndex(FOLLOWING_PROFILES),
    []
  );

  const subscriptions = useMemo(
    () =>
      buildSubscriptions(
        postCollection,
        followingProfileIndex,
        normalizeProfileHandle
      ),
    [postCollection, followingProfileIndex]
  );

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

  const timelinePosts = useMemo(
    () => filterTimelinePosts(posts, activeSubscriptionId),
    [posts, activeSubscriptionId]
  );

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

  const handleProfileOpen = useCallback((profile, navigationState = {}) => {
    openProfileFromHome({
      rememberState: rememberHomeState,
      onOpenProfile,
      profile,
      navigationState,
    });
  }, [onOpenProfile, rememberHomeState]);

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

    const navigationState =
      label === "Foros" ? { initialActiveTab: "mis-foros" } : {};

    navigateWithHomeSnapshot({
      rememberState: rememberHomeState,
      onNavigate: onNavigateSection,
      target: label,
      navigationState,
    });
  }, [handleProfileOpen, onNavigateSection, rememberHomeState]);

  const handleLogout = useCallback(() => {
    localStorage.removeItem("token");
    if (typeof onLogout === "function") {
      onLogout();
    }
  }, [onLogout]);

  const handleAsideSearchSubmit = useCallback((query) => {
    navigateWithHomeSnapshot({
      rememberState: rememberHomeState,
      onNavigate: onSubmitGlobalSearch,
      target: query,
    });
  }, [onSubmitGlobalSearch, rememberHomeState]);

  const handlePublishNews = useCallback(async (payload) => {
    const result = await publishHomeComposerDraft(payload, {
      createPost,
      currentUser: CURRENT_USER,
      publishForoDraftOpinion,
      publishForoDraftPublication,
      dispatchForoPublishedEvent: () => {
        window.dispatchEvent(new CustomEvent("foro-content-published"));
      },
    });

    if (result?.shouldAppendToTimeline && result?.createdType === "post" && result?.createdItem) {
      setPostCollection((previous) => [result.createdItem, ...previous]);
      setTimeReference(Date.now());
    }

    return result?.createdItem ?? null;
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
    navigateWithHomeSnapshot({
      rememberState: rememberHomeState,
      onNavigate: onNavigateSection,
      target: "Siguiendo",
    });
  }, [onNavigateSection, rememberHomeState]);

  const handleOpenExplore = useCallback(() => {
    handleNavClick("Explorar");
  }, [handleNavClick]);

  const handleOpenFeaturedSourceProfile = useCallback((item) => {
    if (!item) {
      return;
    }

    const resolvedProfile = getProfileByHandle(item.handle, item);
    handleProfileOpen(resolvedProfile ?? item);
  }, [handleProfileOpen]);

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
    handleOpenExplore,
    handleOpenFeaturedSourceProfile,
    handleOpenDiscussionShortcut,
    handleAsideSearchSubmit,
    handleCloseModal,
    publishComposer,
    handleProfileOpen,
  };
}
