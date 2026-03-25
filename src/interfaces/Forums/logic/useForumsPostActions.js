import { getForoById } from "../../../shared/repositories/forum";
import { useCallback, useEffect } from "react";

function logForosFeedDebug(step, payload) {
  if (process.env.NODE_ENV === "production") return;
  console.log("[viewport-debug][forum-detail-feed] " + step, payload);
}

export default function useForumsPostActions({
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
      rememberForosState({ selectedPostId: null, selectedOpinionId: opinion.id, selectedNewsId: null });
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
      const routeContext = buildForumRouteContext(post);
      openFeedDetail?.({
        entityType: "news",
        entity: post,
        options: routeContext ? { routeContext } : undefined,
      });
      openPostDetail(post.id);
      rememberForosState({ selectedPostId: post.id, selectedOpinionId: null, selectedNewsId: null });
    },
    [buildForumRouteContext, openFeedDetail, openPostDetail, rememberForosState]
  );

  const handleCloseHomeFeedPostDetail = useCallback(() => {
    closeFeedDetail?.();
    closePostDetail();
    rememberForosState({ selectedPostId: null });
  }, [closeFeedDetail, closePostDetail, rememberForosState]);

  useEffect(() =>
    registerInteractionHandlers({
      openPostDetail: (post, options = {}) => {
        if (!post?.id) return;

        const routeContext = activeForum ? buildForumRouteContext(post) : options?.routeContext ?? null;

        if (options?.mediaId) {
          openFeedDetail?.({
            entityType: "news",
            entity: post,
            options: {
              ...options,
              ...(routeContext ? { routeContext } : {}),
            },
          });

          if (!activeForum && activeTab === "inicio") {
            rememberForosState({ selectedPostId: post.id, selectedOpinionId: null, selectedNewsId: null });
          }
          return;
        }

        if (!activeForum && activeTab === "inicio") {
          handleSelectHomeFeedPost(post);
          return;
        }

        openFeedDetail?.({
          entityType: "news",
          entity: post,
          options: routeContext ? { routeContext } : options,
        });
      },
    }),
  [activeForum, activeTab, buildForumRouteContext, handleSelectHomeFeedPost, openFeedDetail, registerInteractionHandlers, rememberForosState]);

  const handleCloseOpinionDetail = useCallback(() => {
    closeOpinionDetail();
    rememberForosState({ selectedOpinionId: null });
  }, [closeOpinionDetail, rememberForosState]);

  const handleSelectNews = useCallback(
    (newsItem, options = {}) => {
      if (!newsItem) {
        return;
      }

      const previewPost = newsItem.posts?.[0] ?? newsItem;
      if (!previewPost?.id) {
        return;
      }

      const routeContext = buildForumRouteContext(previewPost);
      logForosFeedDebug("news:select", {
        newsItemId: newsItem.id ?? null,
        postId: previewPost.id,
        activeForumId: activeForum?.id ?? null,
        routeContext,
        options,
      });

      openFeedDetail?.({
        entityType: "news",
        entity: previewPost,
        options: {
          ...options,
          ...(routeContext ? { routeContext } : {}),
        },
      });
      setSelectedOpinionId(null);
      setSelectedNewsId(null);
      rememberForosState({ selectedPostId: null, selectedNewsId: null, selectedOpinionId: null });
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
    handleSelectHomeFeedPost,
    handleCloseHomeFeedPostDetail,
    handleSelectNews,
    handleCloseNewsDetail,
  };
}
