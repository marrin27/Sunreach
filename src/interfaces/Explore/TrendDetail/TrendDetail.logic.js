import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import {
  communityVoices,
  exploreTimelines,
  exploreVoiceProfiles,
} from "../../../shared/repositories/exploreRepository";
import {
  buildTrendDetailNarrative,
  buildTrendPosts,
  findTrendById,
  getInitials,
  getTrendSinceLabel,
} from "../../../shared/utils/trends";
import { CURRENT_PROFILE_HANDLE } from "../../../shared/domain/profiles";
import { getProfileByHandle } from "../../../shared/repositories/profile/selectors";
import { LIMITS } from "../../../shared/constants/constants";
import useParallelAsideScroll from "../../../shared/utils/useParallelAsideScroll";
import { useScrollRestore } from "../../../shared/hooks/useScrollRestore";
import useProfileNavigation from "../../../shared/hooks/useProfileNavigation";
import useRememberState from "../../../shared/hooks/useRememberState";
import usePersistOnUnmount from "../../../shared/hooks/usePersistOnUnmount";
import useDetailSelection from "../../../shared/hooks/useDetailSelection";
import { useFeedInteraction } from "../../../shared/contexts/FeedInteractionContext";
import { useAppShell } from "../../../shared/contexts/AppShellContext";

export const conversationTabs = [
  { id: "top", label: "Top" },
  { id: "recientes", label: "Recientes" },
];

export default function useTrendDetailController({
  trendId,
  onCloseTrend,
  initialSelectedPostId = null,
  initialScrollTop = 0,
  onRememberState,
}) {
  const {
    onNavigateSection,
    onLogout,
    onRequestAddNews,
    onOpenProfile,
  } = useAppShell();
  const [activeConversationTab, setActiveConversationTab] = useState("top");
  const {
    selectedId: selectedPostId,
    setSelectedId: setSelectedPostId,
    detailConversationMode,
    openDetail,
    openDiscussion,
    closeDetail,
  } = useDetailSelection({ initialSelectedId: initialSelectedPostId });
  const { registerInteractionHandlers, closeFeedDetail, openFeedDetail } = useFeedInteraction();
  const inlineComposerRef = useRef(null);
  const contentRegionRef = useRef(null);
  const asideRef = useRef(null);
  const [isInlineComposerVisible, setInlineComposerVisible] = useState(true);
  const scrollAreaRef = useRef(null);

  useParallelAsideScroll({ asideRef, scrollContainerRef: contentRegionRef });
  const didHydrateSelectionRef = useRef(false);
  const lastTrendIdRef = useRef(null);

  const trendContext = useMemo(
    () => findTrendById(exploreTimelines, trendId),
    [trendId]
  );

  const resolvedTrend = useMemo(() => {
    if (!trendContext) {
      return null;
    }

    const voiceProfiles = (trendContext.trend.voices ?? [])
      .map((id) => exploreVoiceProfiles[id])
      .filter(Boolean);

    return {
      ...trendContext.trend,
      voiceProfiles,
    };
  }, [trendContext]);

  const trendPosts = useMemo(
    () => buildTrendPosts(resolvedTrend).slice(0, LIMITS.trendDetailMaxPosts),
    [resolvedTrend]
  );

  const selectedPost = useMemo(
    () => trendPosts.find((post) => post.id === selectedPostId) ?? null,
    [trendPosts, selectedPostId]
  );

  const { rememberState: rememberTrendHook, didRememberRef } = useScrollRestore({
    scrollContainerRef: scrollAreaRef,
    initialScrollTop,
    isDetailOpen: !!selectedPost,
  });

  const sinceLabel = getTrendSinceLabel(trendContext?.trend, trendContext?.index ?? 0);
  const activityLabelParts = [sinceLabel, trendContext?.trend.activity].filter(Boolean);
  const activityLabel = activityLabelParts.join(" · ");
  const detailNarrative = buildTrendDetailNarrative(resolvedTrend);

  useEffect(() => {
    if (lastTrendIdRef.current !== trendId) {
      lastTrendIdRef.current = trendId;
      didHydrateSelectionRef.current = true;
      setActiveConversationTab("top");
      setSelectedPostId(initialSelectedPostId ?? null);
      setInlineComposerVisible(true);
      return;
    }

    if (didHydrateSelectionRef.current) {
      return;
    }

    if (initialSelectedPostId == null) {
      return;
    }

    setSelectedPostId((current) => (current == null ? initialSelectedPostId : current));
    didHydrateSelectionRef.current = true;
  }, [initialSelectedPostId, setSelectedPostId, trendId]);

  const orderedPosts = useMemo(() => {
    if (activeConversationTab === "recientes") {
      return [...trendPosts].reverse();
    }

    return trendPosts;
  }, [trendPosts, activeConversationTab]);

  const { remember: rememberTrendState } = useRememberState({
    rememberState: rememberTrendHook,
    didRememberRef,
    onRememberState,
    getBasePayload: () => ({
      selectedPostId,
    }),
  });

  usePersistOnUnmount({
    didRememberRef,
    persist: rememberTrendState,
  });

  const handleProfileOpen = useProfileNavigation({
    onOpenProfile,
    rememberState: rememberTrendState,
    originView: `trend-${trendId}`,
    originSection: "Explorar",
    markRememberedRef: didRememberRef,
  });

  const handleNavigate = (label) => {
    if (label === "Perfil") {
      const currentProfile = getProfileByHandle(CURRENT_PROFILE_HANDLE);
      handleProfileOpen(currentProfile);
      return;
    }

    rememberTrendState();
    didRememberRef.current = true;
    onNavigateSection?.(label);
  };

  const handleLogout = () => {
    onLogout?.();
  };

  const handleAddNews = () => {
    const snapshot = rememberTrendState();
    didRememberRef.current = true;
    onRequestAddNews?.({
      originView: `trend-${trendId}`,
      originSection: "Explorar",
      stateSnapshot: snapshot,
      originTrendId: trendId,
    });
  };

  const handleBack = () => {
    rememberTrendState();
    didRememberRef.current = true;
    onCloseTrend?.();
  };

  const handleSelectPost = useCallback(
    (post, options = {}) => {
      if (!post?.id) {
        return;
      }
      rememberTrendState();
      setInlineComposerVisible(true);
      openFeedDetail?.({ entityType: "news", entity: post, options });
      openDetail(post.id, options);
    },
    [openDetail, openFeedDetail, rememberTrendState]
  );

  useEffect(() => {
    return registerInteractionHandlers({
      openPostDetail: (post, options = {}) => {
        if (!post?.id) return;
        handleSelectPost(post, options);
      },
    });
  }, [handleSelectPost, registerInteractionHandlers]);

  const handleOpenDiscussionShortcut = (post) => {
    rememberTrendState();
    setInlineComposerVisible(true);
    openDiscussion(post.id);
  };

  const handleEditPost = (post) => {
    if (!post) {
      return;
    }
    const snapshot = rememberTrendState();
    didRememberRef.current = true;
    onRequestAddNews?.({
      originView: `trend-${trendId}`,
      originSection: "Explorar",
      stateSnapshot: snapshot,
      originTrendId: trendId,
      presetPost: post,
    });
  };

  const handleClosePostDetail = () => {
    setInlineComposerVisible(true);
    closeFeedDetail?.();
    closeDetail();
  };

  const handleChangeConversationTab = (tabId) => {
    setActiveConversationTab(tabId);
  };

  const handleFocusInlineComposer = () => {
    inlineComposerRef.current?.focus?.();
  };

  const featuredVoices = useMemo(
    () =>
      communityVoices.map((voice) => ({
        id: voice.id,
        displayName: voice.name,
        handle: voice.handle,
        initials: getInitials(voice.name),
        description: voice.bio,
        avatarColor: voice.accent,
      })),
    []
  );

  return {
    activeConversationTab,
    activityLabel,
    asideRef,
    contentRegionRef,
    detailConversationMode,
    detailNarrative,
    featuredVoices,
    handleAddNews,
    handleBack,
    handleChangeConversationTab,
    handleClosePostDetail,
    handleEditPost,
    handleFocusInlineComposer,
    handleLogout,
    handleNavigate,
    handleOpenDiscussionShortcut,
    handleProfileOpen,
    inlineComposerRef,
    isInlineComposerVisible,
    orderedPosts,
    resolvedTrend,
    scrollAreaRef,
    selectedPost,
    setInlineComposerVisible,
    trendPosts,
  };
}
