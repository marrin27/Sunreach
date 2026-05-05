import { useCallback, useMemo } from "react";
import { createForumFeedBehaviorContract } from "../adapters/ForumFeedAdapter";
import { resolveForumRouteContext } from "../routing/forumRouteContext";

function logForumsFeedDebug(step, payload) {
  if (process.env.NODE_ENV === "production") return;
  console.log("[viewport-debug][forum-detail-feed] " + step, payload);
}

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
