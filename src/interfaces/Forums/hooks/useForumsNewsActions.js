import { useCallback, useMemo } from "react";
import { createForumFeedBehaviorContract } from "../adapters/ForumFeedAdapter";
import { resolveForumRouteContext } from "../routing/forumRouteContext";

/**
 * Writes forum feed debug logs outside production.
 *
 * @param {string} step - Debug step name.
 * @param {*} payload - Debug payload.
 * @returns {void}
 */
function logForumsFeedDebug(step, payload) {
  if (process.env.NODE_ENV === "production") return;
  console.log("[viewport-debug][forum-detail-feed] " + step, payload);
}

/**
 * Builds feed behavior handlers for Forum detail news and opinion lists.
 *
 * The hook bridges older local detail selection with the newer feed navigation
 * contract. Forum route context is derived before opening so forum-only content
 * keeps forum-scoped URLs.
 *
 * @param {Object} config - Forum feed action dependencies.
 * @param {Object|null} config.activeForum - Active forum record.
 * @param {Function} config.closeOpinionDetail - Local opinion close handler.
 * @param {Function} config.closeNewsDetail - Local news close handler.
 * @param {Function} config.openOpinionDetail - Local opinion fallback open handler.
 * @param {Function} config.openNewsDetail - Local news fallback open handler.
 * @param {Function} config.rememberForumsState - Persists Forums view state.
 * @param {Function} config.setSelectedNewsId - Selected news setter.
 * @param {Function} config.setSelectedOpinionId - Selected opinion setter.
 * @param {Function} config.closeFeedDetail - Feed navigation close handler.
 * @param {Function} config.openFeedDetail - Feed navigation open handler.
 * @returns {Object} Selection handlers and feed behavior contracts.
 */
export default function useForumsNewsActions({
  activeForum,
  closeOpinionDetail,
  closeNewsDetail,
  openOpinionDetail,
  openNewsDetail,
  rememberForumsState,
  setSelectedNewsId,
  setSelectedOpinionId,
  closeFeedDetail,
  openFeedDetail,
}) {
  const buildForumRouteContext = useCallback(
    (entity = null) => resolveForumRouteContext({ activeForum, entity }),
    [activeForum]
  );

  const forumOpinionFeedBehaviorContract = useMemo(
    () =>
      createForumFeedBehaviorContract({
        entityType: "opinion",
        openFeedDetail,
        resolveRouteContext: buildForumRouteContext,
        onFallbackDetail: (opinion) => openOpinionDetail(opinion.id),
        afterOpen: (opinion, options, { routeContext }) => {
          logForumsFeedDebug("select-opinion", {
            opinionId: opinion.id,
            routeContext,
            forumId: activeForum?.id ?? null,
            options,
          });
          setSelectedNewsId(null);
          rememberForumsState({ selectedNewsId: null, selectedOpinionId: opinion.id });
        },
      }),
    [activeForum?.id, buildForumRouteContext, openFeedDetail, openOpinionDetail, rememberForumsState, setSelectedNewsId]
  );

  const handleSelectOpinion = useCallback(
    (opinion, options = {}) => forumOpinionFeedBehaviorContract.onOpenDetail(opinion, options),
    [forumOpinionFeedBehaviorContract]
  );

  const handleCloseHomeFeedNewsDetail = useCallback(() => {
    closeFeedDetail?.();
    closeNewsDetail();
    rememberForumsState({ selectedNewsId: null });
  }, [closeFeedDetail, closeNewsDetail, rememberForumsState]);

  const handleCloseOpinionDetail = useCallback(() => {
    closeOpinionDetail();
    rememberForumsState({ selectedOpinionId: null });
  }, [closeOpinionDetail, rememberForumsState]);

  const forumNewsFeedBehaviorContract = useMemo(
    () =>
      createForumFeedBehaviorContract({
        entityType: "news",
        openFeedDetail,
        resolveRouteContext: buildForumRouteContext,
        onFallbackDetail: (news) => openNewsDetail(news.id),
        afterOpen: (news, options, { routeContext }) => {
          logForumsFeedDebug("news:select", {
            newsId: news.id,
            activeForumId: activeForum?.id ?? null,
            routeContext,
            options,
          });
          setSelectedOpinionId(null);
          setSelectedNewsId(null);
          rememberForumsState({ selectedNewsId: null, selectedOpinionId: null });
        },
      }),
    [
      activeForum?.id,
      buildForumRouteContext,
      openFeedDetail,
      openNewsDetail,
      rememberForumsState,
      setSelectedNewsId,
      setSelectedOpinionId,
    ]
  );

  const handleSelectNews = useCallback(
    (newsItem, options = {}) => {
      const previewNews = newsItem?.news?.[0] ?? newsItem;
      return forumNewsFeedBehaviorContract.onOpenDetail(previewNews, options);
    },
    [forumNewsFeedBehaviorContract]
  );

  const handleCloseNewsDetail = useCallback(() => {
    logForumsFeedDebug("news-group:close", {
      activeForumId: activeForum?.id ?? null,
    });
    setSelectedNewsId(null);
    rememberForumsState({ selectedNewsId: null });
  }, [activeForum?.id, rememberForumsState, setSelectedNewsId]);

  return {
    handleSelectOpinion,
    handleCloseOpinionDetail,
    handleCloseHomeFeedNewsDetail,
    handleSelectNews,
    handleCloseNewsDetail,
    forumOpinionFeedBehaviorContract,
    forumNewsFeedBehaviorContract,
  };
}
