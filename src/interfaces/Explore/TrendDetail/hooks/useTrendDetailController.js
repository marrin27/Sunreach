import {
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import {
  communityVoices,
  exploreTimelines,
  exploreVoiceProfiles,
} from "../../../../features/explore/repositories/exploreRepository";
import {
  buildTrendDetailNarrative,
  findTrendById,
  getTrendSinceLabelKey,
} from "../../feature-data/explore.trends";
import { getInitials } from "../../../../utils/text";
import { buildTrendNews } from "../feature-data/trendDetail.news";
import { CURRENT_PROFILE_HANDLE } from "@/repositories/profile/currentUser";
import { getProfileByHandle } from "../../../../repositories/profile/selectors";
import { EXPLORE_LIMITS } from "../../feature-data/explore.limits";
import useParallelAsideScroll from "../../../../hooks/useParallelAsideScroll";
import { useScrollRestore } from "../../../../hooks/useScrollRestore";
import useProfileNavigation from "../../../../hooks/useProfileNavigation";
import useRememberState from "../../../../hooks/useRememberState";
import usePersistOnUnmount from "../../../../hooks/usePersistOnUnmount";
import useDetailSelection from "../../../../hooks/useDetailSelection";
import { useFeedInteraction } from "@/components/feeds/behavior/context/FeedInteractionContext";
import { useAppShell } from "@/application/appRouter/shell/context/AppShellContext";
import { useI18n } from "../../../../contexts/I18nContext";
import { translateStatic } from "../../../../i18n/translateStatic";
import { ROUTE_PATHS } from "@/application/navigation/paths";
import { createTrendDetailFeedBehaviorContract } from "../adapters/trendDetailFeedAdapter";

export const TREND_DETAIL_CONVERSATION_TABS = [
  { id: "top", label: translateStatic("tabs.top", {}, "Top") },
  { id: "recent", label: translateStatic("tabs.recent", {}, "Recientes") },
];

/**
 * Coordinates the routed Explore trend detail view.
 *
 * The controller owns route rehydration, detail selection, scroll persistence,
 * feed behavior, profile navigation, and composer handoff. UI parts receive a
 * narrow model so they do not need to know whether detail state came from a
 * direct URL, remembered state, or in-page interaction.
 *
 * @param {Object} params
 * @param {string} params.trendId Current trend route identifier.
 * @param {Function} [params.onCloseTrend] Callback used to return to Explore.
 * @param {string|null} [params.initialSelectedNewsId=null] News detail restored from the route.
 * @param {number} [params.initialScrollTop=0] Scroll offset restored from view memory.
 * @param {Function} [params.onRememberState] Persists trend state before navigation.
 * @returns {Object} Render model, refs, derived data, and event handlers for TrendDetail.
 */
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
  const { closeFeedDetail, openFeedDetail } = useFeedInteraction();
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

    // Voice IDs are stored in the trend dataset; hydrate them here so the page
    // can render profile-backed cards without duplicating profile attributes.
    const voiceProfiles = (trendContext.trend.voices ?? [])
      .map((id) => exploreVoiceProfiles[id])
      .filter(Boolean);

    return {
      ...trendContext.trend,
      voiceProfiles,
    };
  }, [trendContext]);

  const trendNews = useMemo(
    () => buildTrendNews(resolvedTrend).slice(0, EXPLORE_LIMITS.trendDetailMaxNews),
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

    // Direct links can provide a selected news id before trend data is ready.
    // Hydrate it once, unless the user has already made a local choice.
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
        // Feed detail opens through the shared route contract, but the trend
        // page still owns inline composer visibility around that transition.
        beforeOpen: () => setInlineComposerVisible(true),
        onFallbackDetail: (news, options = {}) => openDetail(news.id, options),
      }),
    [openDetail, openFeedDetail, rememberTrendState, trendId]
  );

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
