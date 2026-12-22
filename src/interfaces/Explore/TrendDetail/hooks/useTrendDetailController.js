import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import { useExploreData } from "../../ExploreDataProvider";
import { useFeaturedSources } from "@/features/user";

import {
  buildTrendDetailNarrative,
  findTrendById,
  formatTrendActivityLabel,
  resolveTrendUpdatedAt,
} from "../../feature-data/explore.trends";
import { listTrendNewsPage } from "../feature-data/trendDetail.news";
import { EXPLORE_LIMITS } from "../../feature-data/explore.limits";
import useParallelAsideScroll from "@/hooks/useParallelAsideScroll";
import useViewSnapshot from "@/hooks/useViewSnapshot";
import { useViewNavigationActions } from "@/hooks/useViewNavigationActions";
import usePersistOnUnmount from "@/hooks/usePersistOnUnmount";
import useProfileNavigation from "@/hooks/useProfileNavigation";
import { usePostInteraction } from "@/components/posts/contexts";
import { useAppShell } from "@/application/appShell/context/AppShellContext";
import { useI18n } from "@/i18n/I18nContext";
import { translateStatic } from "@/i18n/translation";
import { ROUTE_PATHS } from "@/application/routing/paths";
import { createTrendDetailPostBehaviorContract } from "../adapters/trendDetailPostAdapter";
import { formatRelativeTime } from "@/utils/date";

/**
 * Exported shared constant used by frontend consumers.
 * @type {*}
 */
export const TREND_DETAIL_CONVERSATION_TABS = [
  { id: "top", label: translateStatic("tabs.top", {}, "Top") },
  { id: "recent", label: translateStatic("tabs.recent", {}, "Recent") },
];

const EMPTY_TREND_PAGE = { nextCursor: null, hasMore: false, isLoading: false, error: null };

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
    onRequestAddPost,
    onOpenProfile,
  } = useAppShell();
  const [activeConversationTab, setActiveConversationTab] = useState("top");
  const { openPostDetail } = usePostInteraction();
  const contentRegionRef = useRef(null);
  const asideRef = useRef(null);
  const { exploreTimelines, isLoading: isLoadingTimelines } = useExploreData();
  const { featuredSources, error: featuredSourcesError } = useFeaturedSources();
  const scrollAreaRef = useRef(null);

  useParallelAsideScroll({ asideRef, scrollContainerRef: contentRegionRef });

  const lastTrendIdRef = useRef(null);

  const trendContext = useMemo(
    () => findTrendById(exploreTimelines, trendId),
    [exploreTimelines, trendId]
  );

  const resolvedTrend = useMemo(() => {
    if (!trendContext) {
      return null;
    }

    // The backend already resolves each voice to a compact profile.
    const voiceUsers = (trendContext.trend.voices ?? []).filter(
      (voice) => voice && typeof voice === "object"
    );

    return {
      ...trendContext.trend,
      voiceUsers,
    };
  }, [trendContext]);
  const [trendNews, setTrendNews] = useState([]);
  const [trendNewsPage, setTrendNewsPage] = useState(EMPTY_TREND_PAGE);

  useEffect(() => {
    let isActive = true;

    if (!resolvedTrend) {
      setTrendNews([]);
      setTrendNewsPage(EMPTY_TREND_PAGE);
      return undefined;
    }

    listTrendNewsPage(resolvedTrend)
      .then((page) => {
        if (isActive) {
          setTrendNews(page.items.slice(0, EXPLORE_LIMITS.trendDetailMaxNews));
          setTrendNewsPage({ ...EMPTY_TREND_PAGE, nextCursor: page.nextCursor, hasMore: page.hasMore });
        }
      })
      .catch(() => {
        if (isActive) {
          setTrendNews([]);
          setTrendNewsPage(EMPTY_TREND_PAGE);
        }
      });

    return () => {
      isActive = false;
    };
  }, [resolvedTrend]);

  const loadMoreTrendNews = useCallback(async () => {
    if (!resolvedTrend || !trendNewsPage.hasMore || !trendNewsPage.nextCursor || trendNewsPage.isLoading) {
      return;
    }

    setTrendNewsPage((previous) => ({ ...previous, isLoading: true, error: null }));
    try {
      const page = await listTrendNewsPage(resolvedTrend, { cursor: trendNewsPage.nextCursor });
      setTrendNews((previous) => {
        const seen = new Set(previous.map((item) => item.id));
        return [...previous, ...page.items.filter((item) => !seen.has(item.id))];
      });
      setTrendNewsPage({ nextCursor: page.nextCursor, hasMore: page.hasMore, isLoading: false, error: null });
    } catch (error) {
      setTrendNewsPage((previous) => ({ ...previous, isLoading: false, error }));
    }
  }, [resolvedTrend, trendNewsPage]);

  const trendNewsLoadMore = {
    hasMore: trendNewsPage.hasMore,
    isLoading: trendNewsPage.isLoading,
    error: trendNewsPage.error,
    onLoadMore: loadMoreTrendNews,
  };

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
    handleAddPost,
    handleLogout,
    handleCloseView,
  } = useViewNavigationActions({
    rememberState: buildSnapshot,
    didRememberRef,
    onNavigateSection,
    onRequestAddPost,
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
      }),
    [openPostDetail, buildSnapshot, trendId]
  );

  const handleEditPost = (news) => {
    if (!news) {
      return;
    }

    handleAddPost({ presetPost: news });
  };

  const handleChangeConversationTab = (tabId) => {
    setActiveConversationTab(tabId);
  };

  return {
    activeConversationTab,
    activityLabel,
    lastUpdatedLabel,
    asideRef,
    contentRegionRef,
    detailNarrative,
    featuredSources,
    featuredSourcesError,
    handleAddPost,
    handleBack,
    handleChangeConversationTab,
    handleEditPost,
    handleLogout,
    handleNavigate,
    handleProfileOpen,
    isLoadingTrend: isLoadingTimelines && !resolvedTrend,
    orderedNews,
    resolvedTrend,
    scrollAreaRef,
    trendPostBehaviorContract,
    trendNews,
    trendNewsLoadMore,
  };
}
