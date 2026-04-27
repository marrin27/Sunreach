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
} from "../../../features/explore/repositories/exploreRepository";
import {
  buildTrendDetailNarrative,
  findTrendById,
  getInitials,
  getTrendSinceLabelKey,
} from "../../../shared/utils/trends";
import { buildTrendNews } from "./trendNews";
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
import { useI18n } from "../../../shared/contexts/I18nContext";
import { translateStatic } from "../../../shared/i18n/translateStatic";
import { createTrendDetailFeedBehaviorContract } from "./TrendDetailFeedAdapter";
import { ROUTE_PATHS } from "../../../app/next/routing/helpers/routePaths";

export const conversationTabs = [
  { id: "top", label: translateStatic("tabs.top", {}, "Top") },
  { id: "recent", label: translateStatic("tabs.recent", {}, "Recientes") },
];

export default function useTrendDetailController({
  trendId,
  onCloseTrend,
  initialSelectedNewsId = null,
  initialScrollTop = 0,
  onRememberState,
}) {
  const { t } = useI18n();
  const {
    onNavigateSection,
    onLogout,
    onRequestAddNews,
    onOpenProfile,
  } = useAppShell();
  const [activeConversationTab, setActiveConversationTab] = useState("top");
  const {
    selectedId: selectedNewsId,
    setSelectedId: setSelectedNewsId,
    detailConversationMode,
    openDetail,
    closeDetail,
  } = useDetailSelection({ initialSelectedId: initialSelectedNewsId });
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

  const trendNews = useMemo(
    () => buildTrendNews(resolvedTrend).slice(0, LIMITS.trendDetailMaxNews),
    [resolvedTrend]
  );

  const selectedNews = useMemo(
    () => trendNews.find((news) => news.id === selectedNewsId) ?? null,
    [trendNews, selectedNewsId]
  );

  const { rememberState: rememberTrendHook, didRememberRef } = useScrollRestore({
    scrollContainerRef: scrollAreaRef,
    initialScrollTop,
    isDetailOpen: !!selectedNews,
  });

  const sinceLabelKey = getTrendSinceLabelKey(trendContext?.trend, trendContext?.index ?? 0);
  const sinceLabel = t(sinceLabelKey, {}, "");
  const activityLabelParts = [sinceLabel, trendContext?.trend.activity].filter(Boolean);
  const activityLabel = activityLabelParts.join(" · ");
  const detailNarrative = buildTrendDetailNarrative(resolvedTrend);

  useEffect(() => {
    if (lastTrendIdRef.current !== trendId) {
      lastTrendIdRef.current = trendId;
      didHydrateSelectionRef.current = true;
      setActiveConversationTab("top");
      setSelectedNewsId(initialSelectedNewsId ?? null);
      setInlineComposerVisible(true);
      return;
    }

    if (didHydrateSelectionRef.current) {
      return;
    }

    if (initialSelectedNewsId == null) {
      return;
    }

    setSelectedNewsId((current) => (current == null ? initialSelectedNewsId : current));
    didHydrateSelectionRef.current = true;
  }, [initialSelectedNewsId, setSelectedNewsId, trendId]);

  const orderedNews = useMemo(() => {
    if (activeConversationTab === "recent") {
      return [...trendNews].reverse();
    }

    return trendNews;
  }, [trendNews, activeConversationTab]);

  const { remember: rememberTrendState } = useRememberState({
    rememberState: rememberTrendHook,
    didRememberRef,
    onRememberState,
    getBasePayload: () => ({
      selectedNewsId,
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

  const trendFeedBehaviorContract = useMemo(
    () =>
      createTrendDetailFeedBehaviorContract({
        openFeedDetail,
        originPath: ROUTE_PATHS.trend(trendId),
        rememberTrendState,
        beforeOpen: () => setInlineComposerVisible(true),
        onFallbackDetail: (news, options = {}) => openDetail(news.id, options),
      }),
    [openDetail, openFeedDetail, rememberTrendState, trendId]
  );

  const handleSelectNews = useCallback(
    (news, options = {}) => trendFeedBehaviorContract.onOpenDetail(news, options),
    [trendFeedBehaviorContract]
  );

  useEffect(() => {
    // Legacy bridge for external detail requests into an active trend route.
    // Trend feed interactions are declared by trendFeedBehaviorContract.
    return registerInteractionHandlers({
      openNewsDetail: (news, options = {}) => {
        if (!news?.id) return;
        handleSelectNews(news, options);
      },
    });
  }, [handleSelectNews, registerInteractionHandlers]);

  const handleEditNews = (news) => {
    if (!news) {
      return;
    }
    const snapshot = rememberTrendState();
    didRememberRef.current = true;
    onRequestAddNews?.({
      originView: `trend-${trendId}`,
      originSection: "Explorar",
      stateSnapshot: snapshot,
      originTrendId: trendId,
      presetNews: news,
    });
  };

  const handleCloseNewsDetail = () => {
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
    handleCloseNewsDetail,
    handleEditNews,
    handleFocusInlineComposer,
    handleLogout,
    handleNavigate,
    handleProfileOpen,
    inlineComposerRef,
    isInlineComposerVisible,
    orderedNews,
    resolvedTrend,
    scrollAreaRef,
    selectedNews,
    setInlineComposerVisible,
    trendFeedBehaviorContract,
    trendNews,
  };
}
