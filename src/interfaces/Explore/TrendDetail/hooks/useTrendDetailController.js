import {
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import {
  communityVoices as INITIAL_COMMUNITY_VOICES,
  exploreTimelines as INITIAL_EXPLORE_TIMELINES,
  exploreVoiceUsers,
  listCommunityVoices,
  listExploreTimelines,
} from "@/features/explore/repositories/explore.repository";

import {
  buildTrendDetailNarrative,
  findTrendById,
  formatTrendActivityLabel,
  getTrendSinceLabelKey,
  resolveTrendUpdatedAt,
} from "../../feature-data/explore.trends";
import { getInitials } from "@/utils/text";
import { buildTrendNews } from "../feature-data/trendDetail.news";
import { EXPLORE_LIMITS } from "../../feature-data/explore.limits";
import useParallelAsideScroll from "@/hooks/useParallelAsideScroll";
import { useScrollRestore } from "@/hooks/useScrollRestore";
import useProfileNavigation from "@/hooks/useProfileNavigation";
import useRememberState from "@/hooks/useRememberState";
import usePersistOnUnmount from "@/hooks/usePersistOnUnmount";
import useDetailSelection from "@/hooks/useDetailSelection";
import { usePostInteraction } from "@/components/posts/behavior/context/PostInteractionContext";
import { useAppShell } from "@/application/appShell/context/AppShellContext";
import { useI18n } from "@/i18n/I18nContext";
import { translateStatic } from "@/i18n/translation";
import { ROUTE_PATHS } from "@/application/routing/paths";
import { createTrendDetailPostBehaviorContract } from "../adapters/trendDetailPostAdapter";
import { formatRelativeTime } from "@/utils/date";

export const TREND_DETAIL_CONVERSATION_TABS = [
  { id: "top", label: translateStatic("tabs.top", {}, "Top") },
  { id: "recent", label: translateStatic("tabs.recent", {}, "Recent") },
];

/**
 * Coordinates the routed Explore trend detail view.
 *
 * The controller owns route rehydration, detail selection, scroll persistence,
 * post behavior, profile navigation, and composer handoff. UI parts receive a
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
  const { locale, t } = useI18n();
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
  const { closePostDetail, openPostDetail } = usePostInteraction();
  const inlineComposerRef = useRef(null);
  const contentRegionRef = useRef(null);
  const asideRef = useRef(null);
  const [isInlineComposerVisible, setInlineComposerVisible] = useState(true);
  const [communityVoices, setCommunityVoices] = useState(INITIAL_COMMUNITY_VOICES);
  const [exploreTimelines, setExploreTimelines] = useState(INITIAL_EXPLORE_TIMELINES);
  const scrollAreaRef = useRef(null);

  useParallelAsideScroll({ asideRef, scrollContainerRef: contentRegionRef });

  useEffect(() => {
    let isActive = true;

    async function loadExploreData() {
      const [nextTimelines, nextVoices] = await Promise.all([
        listExploreTimelines(),
        listCommunityVoices(),
      ]);

      if (!isActive) {
        return;
      }

      setExploreTimelines(nextTimelines);
      setCommunityVoices(nextVoices);
    }

    loadExploreData();

    return () => {
      isActive = false;
    };
  }, []);

  const didHydrateSelectionRef = useRef(false);
  const lastTrendIdRef = useRef(null);

  const trendContext = useMemo(
    () => findTrendById(exploreTimelines, trendId),
    [exploreTimelines, trendId]
  );

  const resolvedTrend = useMemo(() => {
    if (!trendContext) {
      return null;
    }

    // Voice IDs are stored in the trend dataset; hydrate them here so the page
    // can render profile-backed cards without duplicating profile attributes.
    const voiceUsers = (trendContext.trend.voices ?? [])
      .map((id) => exploreVoiceUsers[id])
      .filter(Boolean);

    return {
      ...trendContext.trend,
      voiceUsers,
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
  const updatedAt = resolveTrendUpdatedAt(trendContext?.trend, trendContext?.index ?? 0);
  const updatedRelativeLabel = formatRelativeTime(updatedAt);
  const lastUpdatedLabel = t(
    "trends.lastUpdated",
    { time: updatedRelativeLabel },
    `Last updated ${updatedRelativeLabel}`
  );
  const activityLabel = formatTrendActivityLabel({
    count: trendContext?.trend.mentionsCount,
    unit: trendContext?.trend.mentionsUnit,
    locale,
    t,
  });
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
    originSection: "Explore",
    markRememberedRef: didRememberRef,
  });

  const handleNavigate = (label) => {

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
      originSection: "Explore",
      stateSnapshot: snapshot,
      originTrendId: trendId,
    });
  };

  const handleBack = () => {
    rememberTrendState();
    didRememberRef.current = true;
    onCloseTrend?.();
  };

  const trendPostBehaviorContract = useMemo(
    () =>
      createTrendDetailPostBehaviorContract({
        openPostDetail,
        originPath: ROUTE_PATHS.trend(trendId),
        rememberTrendState,
        // Post detail opens through the shared route contract, but the trend
        // page still owns inline composer visibility around that transition.
        beforeOpen: () => setInlineComposerVisible(true),
        onFallbackDetail: (news, options = {}) => openDetail(news.id, options),
      }),
    [openDetail, openPostDetail, rememberTrendState, trendId]
  );

  const handleEditNews = (news) => {
    if (!news) {
      return;
    }
    const snapshot = rememberTrendState();
    didRememberRef.current = true;
    onRequestAddNews?.({
      originView: `trend-${trendId}`,
      originSection: "Explore",
      stateSnapshot: snapshot,
      originTrendId: trendId,
      presetPost: news,
    });
  };

  const handleCloseNewsDetail = () => {
    setInlineComposerVisible(true);
    closePostDetail?.();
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
        bio: voice.bio,
      })),
    [communityVoices]
  );

  return {
    activeConversationTab,
    activityLabel,
    lastUpdatedLabel,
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
    trendPostBehaviorContract,
    trendNews,
  };
}
