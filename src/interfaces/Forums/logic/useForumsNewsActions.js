import { useCallback, useMemo } from "react";
import { createForumFeedBehaviorContract } from "./ForumFeedAdapter";
import { resolveForumRouteContext } from "./forumRouteContext";

function logForosFeedDebug(step, payload) {
  if (process.env.NODE_ENV === "production") return;
  console.log("[viewport-debug][forum-detail-feed] " + step, payload);
}

export default function useForumsNewsActions({
  activeForum,
  closeOpinionDetail,
  closeNewsDetail,
  openOpinionDetail,
  openNewsDetail,
  rememberForosState,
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
          logForosFeedDebug("select-opinion", {
            opinionId: opinion.id,
            routeContext,
            forumId: activeForum?.id ?? null,
            options,
          });
          setSelectedNewsId(null);
          rememberForosState({ selectedNewsId: null, selectedOpinionId: opinion.id });
        },
      }),
    [activeForum?.id, buildForumRouteContext, openFeedDetail, openOpinionDetail, rememberForosState, setSelectedNewsId]
  );

  const handleSelectOpinion = useCallback(
    (opinion, options = {}) => forumOpinionFeedBehaviorContract.onOpenDetail(opinion, options),
    [forumOpinionFeedBehaviorContract]
  );

  const handleCloseHomeFeedNewsDetail = useCallback(() => {
    closeFeedDetail?.();
    closeNewsDetail();
    rememberForosState({ selectedNewsId: null });
  }, [closeFeedDetail, closeNewsDetail, rememberForosState]);

  const handleCloseOpinionDetail = useCallback(() => {
    closeOpinionDetail();
    rememberForosState({ selectedOpinionId: null });
  }, [closeOpinionDetail, rememberForosState]);

  const forumNewsFeedBehaviorContract = useMemo(
    () =>
      createForumFeedBehaviorContract({
        entityType: "news",
        openFeedDetail,
        resolveRouteContext: buildForumRouteContext,
        onFallbackDetail: (news) => openNewsDetail(news.id),
        afterOpen: (news, options, { routeContext }) => {
          logForosFeedDebug("news:select", {
            newsId: news.id,
            activeForumId: activeForum?.id ?? null,
            routeContext,
            options,
          });
          setSelectedOpinionId(null);
          setSelectedNewsId(null);
          rememberForosState({ selectedNewsId: null, selectedOpinionId: null });
        },
      }),
    [
      activeForum?.id,
      buildForumRouteContext,
      openFeedDetail,
      openNewsDetail,
      rememberForosState,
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
    logForosFeedDebug("news-group:close", {
      activeForumId: activeForum?.id ?? null,
    });
    setSelectedNewsId(null);
    rememberForosState({ selectedNewsId: null });
  }, [activeForum?.id, rememberForosState, setSelectedNewsId]);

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
