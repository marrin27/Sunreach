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
  resolveTrendUpdatedAt,
} from "../../feature-data/explore.trends";
import { getInitials } from "@/utils/text";
import { buildTrendNews } from "../feature-data/trendDetail.news";
import { EXPLORE_LIMITS } from "../../feature-data/explore.limits";
import useParallelAsideScroll from "@/hooks/useParallelAsideScroll";
import useViewSnapshot from "@/hooks/useViewSnapshot";
import { useViewNavigationActions } from "@/hooks/useViewNavigationActions";
import usePersistOnUnmount from "@/hooks/usePersistOnUnmount";
import useProfileNavigation from "@/hooks/useProfileNavigation";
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
 * The controller owns route rehydration, scroll persistence,
 * post behavior, profile navigation, and composer handoff.
 *
 * @param {Object} params
 * @param {string} params.trendId Current trend route identifier.
 * @param {Function} [params.onCloseTrend] Callback used to return to Explore.
 * @param {number} [params.initialScrollTop=0] Scroll offset restored from view memory.
 * @param {Function} [params.onRememberState] Persists trend state before navigation.
 * @returns {Object} Render model, refs, derived data, and event handlers for TrendDetail.
 */
export default function useTrendDetailController({
  trendId,
  onCloseTrend,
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
  const { openPostDetail } = usePostInteraction();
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

  const lastTrendIdRef = useRef(null);

  const trendContext = useMemo(
    () => findTrendById(exploreTimelines, trendId),
    [exploreTimelines, trendId]
  );

  const resolvedTrend = useMemo(() => {
    if (!trendContext) {
      return null;
    }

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

  const { buildSnapshot, didRememberRef } = useViewSnapshot({
    scrollContainerRef: scrollAreaRef,
    initialScrollTop,
    onRememberState,
    getBasePayload: () => ({}),
  });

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
      setActiveConversationTab("top");
      setInlineComposerVisible(true);
      return;
    }
  }, [trendId]);

  const orderedNews = useMemo(() => {
    if (activeConversationTab === "recent") {
      return [...trendNews].reverse();
    }

    return trendNews;
  }, [trendNews, activeConversationTab]);

  usePersistOnUnmount({
    didRememberRef,
    persist: buildSnapshot,
  });

  const handleProfileOpen = useProfileNavigation({
    onOpenProfile,
    rememberState: buildSnapshot,
    originView: `trend-${trendId}`,
    originSection: "Explore",
    markRememberedRef: didRememberRef,
  });

  const {
    handleNavigate,
    handleAddNews,
    handleLogout,
    handleCloseView,
  } = useViewNavigationActions({
    rememberState: buildSnapshot,
    didRememberRef,
    onNavigateSection,
    onRequestAddNews,
    onLogout,
    onCloseView: onCloseTrend,
    originView: `trend-${trendId}`,
    originSection: "Explore",
    getAddNewsPayload: () => ({
      originTrendId: trendId,
    }),
  });

  const handleBack = () => handleCloseView();

  const trendPostBehaviorContract = useMemo(
    () =>
      createTrendDetailPostBehaviorContract({
        openPostDetail,
        originPath: ROUTE_PATHS.trend(trendId),
        rememberTrendState: buildSnapshot,
        beforeOpen: () => setInlineComposerVisible(true),
      }),
    [openPostDetail, buildSnapshot, trendId]
  );

  const handleEditNews = (news) => {
    if (!news) {
      return;
    }

    handleAddNews({ presetPost: news });
  };

  const handleCloseNewsDetail = () => {
    setInlineComposerVisible(true);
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
    setInlineComposerVisible,
    trendPostBehaviorContract,
    trendNews,
  };
}