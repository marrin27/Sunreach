import { getForoById } from "../../../features/forums/repositories/forum";
import { useCallback, useEffect, useMemo } from "react";
import openFeedDetailIfAvailable from "../../../app/next/navigation/openFeedDetailIfAvailable";
import { createForumFeedBehaviorContract } from "./ForumFeedAdapter";

function logForosFeedDebug(step, payload) {
  if (process.env.NODE_ENV === "production") return;
  console.log("[viewport-debug][forum-detail-feed] " + step, payload);
}

export default function useForumsNewsActions({
  activeForum,
  activeTab,
  closeOpinionDetail,
  closeNewsDetail,
  openOpinionDetail,
  openNewsDetail,
  registerInteractionHandlers,
  rememberForosState,
  setSelectedNewsId,
  setSelectedOpinionId,
  closeFeedDetail,
  openFeedDetail,
}) {
  const buildForumRouteContext = useCallback((entity = null) => {
    const entityForum = entity?.forumId ? getForoById(entity.forumId) : null;
    const targetForum = activeForum ?? entityForum ?? null;
    const forumScope = targetForum?.routeId ?? targetForum?.id ?? null;
    if (!forumScope) return null;

    return {
      forum: forumScope,
      scopeType: "forum",
    };
  }, [activeForum]);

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

  // Legacy bridge for external opinion opens while Forums is mounted. Forum
  // feed rows use forumOpinionFeedBehaviorContract for their own semantics.
  useEffect(
    () =>
      registerInteractionHandlers({
        openOpinionDetail: (opinion, options = {}) => {
          if (!opinion?.id) return;
          handleSelectOpinion(opinion, options);
        },
      }),
    [handleSelectOpinion, registerInteractionHandlers]
  );

  const handleSelectHomeFeedNews = useCallback(
    (news) => {
      if (!news?.id) {
        return;
      }
      openNewsDetail(news.id);
      rememberForosState({ selectedNewsId: news.id, selectedOpinionId: null });
    },
    [openNewsDetail, rememberForosState]
  );

  const handleCloseHomeFeedNewsDetail = useCallback(() => {
    closeFeedDetail?.();
    closeNewsDetail();
    rememberForosState({ selectedNewsId: null });
  }, [closeFeedDetail, closeNewsDetail, rememberForosState]);

  // Legacy bridge for external news opens into Forums/Home forum feeds. The
  // actual card/media/profile behavior is declared in ForumFeedAdapter below.
  useEffect(() =>
    registerInteractionHandlers({
      openNewsDetail: (news, options = {}) => {
        if (!news?.id) return;

        const routeContext = activeForum ? buildForumRouteContext(news) : options?.routeContext ?? null;

        const detailOptions = routeContext ? { ...options, routeContext } : options;
        const openedOnRoute = openFeedDetailIfAvailable({
          openFeedDetail,
          entityType: "news",
          entity: news,
          options: detailOptions,
        });

        if (openedOnRoute) {
          if (!activeForum && activeTab === "home") {
            rememberForosState({ selectedNewsId: news.id, selectedOpinionId: null });
          }
          return;
        }

        if (!activeForum && activeTab === "home") {
          handleSelectHomeFeedNews(news);
          return;
        }

        openNewsDetail(news.id);
      },
    }),
  [activeForum, activeTab, buildForumRouteContext, handleSelectHomeFeedNews, openFeedDetail, registerInteractionHandlers, rememberForosState]);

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
    handleSelectHomeFeedNews,
    handleCloseHomeFeedNewsDetail,
    handleSelectNews,
    handleCloseNewsDetail,
    forumOpinionFeedBehaviorContract,
    forumNewsFeedBehaviorContract,
  };
}
