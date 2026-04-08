import { getForoById } from "../../../shared/repositories/forum";
import { useCallback, useEffect } from "react";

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

  const handleSelectOpinion = useCallback(
    (opinion, options = {}) => {
      if (!opinion) {
        return;
      }
      const routeContext = buildForumRouteContext(opinion);
      logForosFeedDebug("select-opinion", { opinionId: opinion.id, routeContext, forumId: activeForum?.id ?? null, options });
      openFeedDetail?.({ entityType: "opinion", entity: opinion, options: { ...options, routeContext } });
      openOpinionDetail(opinion.id);
      setSelectedNewsId(null);
      rememberForosState({ selectedNewsId: null, selectedOpinionId: opinion.id });
    },
    [activeForum?.id, buildForumRouteContext, openFeedDetail, openOpinionDetail, rememberForosState, setSelectedNewsId]
  );

  useEffect(
    () =>
      registerInteractionHandlers({
        openOpinionDetail: (opinion, options = {}) => {
          if (!opinion?.id) return;
          if (options?.mediaId) {
            const routeContext = buildForumRouteContext(opinion);
            logForosFeedDebug("select-opinion-media", { opinionId: opinion.id, routeContext, options });
            if (typeof openFeedDetail === "function") {
              openFeedDetail({ entityType: "opinion", entity: opinion, options: { ...options, routeContext } });
            }
            openOpinionDetail(opinion.id);
            setSelectedNewsId(null);
            rememberForosState({ selectedNewsId: null, selectedOpinionId: opinion.id });
            return;
          }
          handleSelectOpinion(opinion);
        },
      }),
    [buildForumRouteContext, handleSelectOpinion, openFeedDetail, openOpinionDetail, registerInteractionHandlers, rememberForosState, setSelectedNewsId]
  );

  const handleSelectHomeFeedNews = useCallback(
    (news) => {
      if (!news?.id) {
        return;
      }
      const routeContext = buildForumRouteContext(news);
      openFeedDetail?.({
        entityType: "news",
        entity: news,
        options: routeContext ? { routeContext } : undefined,
      });
      openNewsDetail(news.id);
      rememberForosState({ selectedNewsId: news.id, selectedOpinionId: null });
    },
    [buildForumRouteContext, openFeedDetail, openNewsDetail, rememberForosState]
  );

  const handleCloseHomeFeedNewsDetail = useCallback(() => {
    closeFeedDetail?.();
    closeNewsDetail();
    rememberForosState({ selectedNewsId: null });
  }, [closeFeedDetail, closeNewsDetail, rememberForosState]);

  useEffect(() =>
    registerInteractionHandlers({
      openNewsDetail: (news, options = {}) => {
        if (!news?.id) return;

        const routeContext = activeForum ? buildForumRouteContext(news) : options?.routeContext ?? null;

        if (options?.mediaId) {
          if (typeof openFeedDetail === "function") {
            openFeedDetail({
              entityType: "news",
              entity: news,
              options: {
                ...options,
                ...(routeContext ? { routeContext } : {}),
              },
            });
          } else {
            openNewsDetail(news.id);
          }

          if (!activeForum && activeTab === "home") {
            rememberForosState({ selectedNewsId: news.id, selectedOpinionId: null });
          }
          return;
        }

        if (!activeForum && activeTab === "home") {
          handleSelectHomeFeedNews(news);
          return;
        }

        openFeedDetail?.({
          entityType: "news",
          entity: news,
          options: routeContext ? { routeContext } : options,
        });
      },
    }),
  [activeForum, activeTab, buildForumRouteContext, handleSelectHomeFeedNews, openFeedDetail, registerInteractionHandlers, rememberForosState]);

  const handleCloseOpinionDetail = useCallback(() => {
    closeOpinionDetail();
    rememberForosState({ selectedOpinionId: null });
  }, [closeOpinionDetail, rememberForosState]);

  const handleSelectNews = useCallback(
    (newsItem, options = {}) => {
      if (!newsItem) {
        return;
      }

      const previewNews = newsItem.news?.[0] ?? newsItem;
      if (!previewNews?.id) {
        return;
      }

      const routeContext = buildForumRouteContext(previewNews);
      logForosFeedDebug("news:select", {
        newsItemId: newsItem.id ?? null,
        newsId: previewNews.id,
        activeForumId: activeForum?.id ?? null,
        routeContext,
        options,
      });

      openFeedDetail?.({
        entityType: "news",
        entity: previewNews,
        options: {
          ...options,
          ...(routeContext ? { routeContext } : {}),
        },
      });
      setSelectedOpinionId(null);
      setSelectedNewsId(null);
      rememberForosState({ selectedNewsId: null, selectedOpinionId: null });
    },
    [activeForum?.id, buildForumRouteContext, openFeedDetail, rememberForosState, setSelectedNewsId, setSelectedOpinionId]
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
  };
}
