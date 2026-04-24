import { getForoById } from "../../../features/forums/repositories/forum";
import { useCallback, useEffect } from "react";
<<<<<<< HEAD
import openFeedDetailIfAvailable from "../../../platform/next/navigation/openFeedDetailIfAvailable";
=======
import openFeedDetailIfAvailable from "../../../app/next/navigation/openFeedDetailIfAvailable";
>>>>>>> improving_ui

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
      const openedOnRoute = openFeedDetailIfAvailable({
        openFeedDetail,
        entityType: "opinion",
        entity: opinion,
        options: { ...options, routeContext },
      });

      if (!openedOnRoute) {
        openOpinionDetail(opinion.id);
      }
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
            const openedOnRoute = openFeedDetailIfAvailable({
              openFeedDetail,
              entityType: "opinion",
              entity: opinion,
              options: { ...options, routeContext },
            });
            if (!openedOnRoute) {
              openOpinionDetail(opinion.id);
            }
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

      openFeedDetailIfAvailable({
        openFeedDetail,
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
