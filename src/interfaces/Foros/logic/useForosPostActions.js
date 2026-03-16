import { useCallback, useEffect } from "react";

const FOROS_FEED_DEBUG_PREFIX = "[feed-debug][foros-post-actions]";

function logForosFeedDebug(step, payload) {
  if (process.env.NODE_ENV === "production") return;
  console.log(`${FOROS_FEED_DEBUG_PREFIX} ${step}`, payload);
}

export default function useForosPostActions({
  activeForum,
  activeTab,
  closeOpinionDetail,
  closePostDetail,
  openOpinionDetail,
  openPostDetail,
  registerInteractionHandlers,
  rememberForosState,
  setSelectedNewsId,
  setSelectedOpinionId,
  closeFeedDetail,
  openFeedDetail,
}) {
  const buildForumRouteContext = useCallback((entity = null) => {
    if (!activeForum?.title || !activeForum?.createdBy) return null;
    const prefersForumScope = Boolean(entity?.forumOnly);

    return prefersForumScope
      ? {
          forum: activeForum.title,
          scopeType: "forum",
        }
      : {
          handle: String(activeForum.createdBy).replace(/^@+/, ""),
          forum: activeForum.title,
          scopeType: "handle",
        };
  }, [activeForum?.createdBy, activeForum?.title]);

  const handleSelectOpinion = useCallback(
    (opinion) => {
      if (!opinion) {
        return;
      }
      const routeContext = buildForumRouteContext(opinion);
      logForosFeedDebug("select-opinion", { opinionId: opinion.id, routeContext, forumId: activeForum?.id ?? null });
      openFeedDetail?.({ entityType: "opinion", entity: opinion, options: { routeContext } });
      openOpinionDetail(opinion.id);
      setSelectedNewsId(null);
      rememberForosState({ selectedPostId: null, selectedOpinionId: opinion.id, selectedNewsId: null });
    },
    [buildForumRouteContext, openFeedDetail, openOpinionDetail, rememberForosState, setSelectedNewsId]
  );

  useEffect(
    () =>
      registerInteractionHandlers({
        openOpinionDetail: (opinion, options = {}) => {
          if (!opinion?.id) return;
          if (options?.mediaId) {
            const routeContext = buildForumRouteContext(opinion);
            logForosFeedDebug("select-opinion-media", { opinionId: opinion.id, routeContext, options });
            openFeedDetail?.({ entityType: "opinion", entity: opinion, options: { ...options, routeContext } });
            openOpinionDetail(opinion.id);
            setSelectedNewsId(null);
            rememberForosState({ selectedPostId: null, selectedOpinionId: opinion.id, selectedNewsId: null });
            return;
          }
          handleSelectOpinion(opinion);
        },
      }),
    [buildForumRouteContext, handleSelectOpinion, openFeedDetail, openOpinionDetail, registerInteractionHandlers, rememberForosState, setSelectedNewsId]
  );

  const handleSelectHomeFeedPost = useCallback(
    (post) => {
      if (!post?.id) {
        return;
      }
      openFeedDetail?.({ entityType: "news", entity: post });
      openPostDetail(post.id);
      rememberForosState({ selectedPostId: post.id, selectedOpinionId: null, selectedNewsId: null });
    },
    [openFeedDetail, openPostDetail, rememberForosState]
  );

  const handleCloseHomeFeedPostDetail = useCallback(() => {
    closeFeedDetail?.();
    closePostDetail();
    rememberForosState({ selectedPostId: null });
  }, [closeFeedDetail, closePostDetail, rememberForosState]);

  useEffect(() => {
    if (activeForum || activeTab !== "inicio") {
      return undefined;
    }

    return registerInteractionHandlers({
      openPostDetail: (post, options = {}) => {
        if (!post?.id) return;
        if (options?.mediaId) {
          openFeedDetail?.({ entityType: "news", entity: post, options });
          rememberForosState({ selectedPostId: post.id, selectedOpinionId: null, selectedNewsId: null });
          return;
        }
        handleSelectHomeFeedPost(post);
      },
    });
  }, [activeForum, activeTab, handleSelectHomeFeedPost, openFeedDetail, registerInteractionHandlers, rememberForosState]);

  const handleCloseOpinionDetail = useCallback(() => {
    closeOpinionDetail();
    rememberForosState({ selectedOpinionId: null });
  }, [closeOpinionDetail, rememberForosState]);

  const handleSelectNews = useCallback(
    (newsItem) => {
      if (!newsItem) {
        return;
      }
      openFeedDetail?.({ entityType: "news", entity: newsItem, options: { routeContext: buildForumRouteContext(newsItem) } });
      setSelectedNewsId(newsItem.id);
      setSelectedOpinionId(null);
      rememberForosState({ selectedPostId: null, selectedNewsId: newsItem.id, selectedOpinionId: null });
    },
    [buildForumRouteContext, openFeedDetail, rememberForosState, setSelectedNewsId, setSelectedOpinionId]
  );

  const handleCloseNewsDetail = useCallback(() => {
    closeFeedDetail?.();
    setSelectedNewsId(null);
    rememberForosState({ selectedNewsId: null });
  }, [closeFeedDetail, rememberForosState, setSelectedNewsId]);

  return {
    handleSelectOpinion,
    handleCloseOpinionDetail,
    handleSelectHomeFeedPost,
    handleCloseHomeFeedPostDetail,
    handleSelectNews,
    handleCloseNewsDetail,
  };
}
