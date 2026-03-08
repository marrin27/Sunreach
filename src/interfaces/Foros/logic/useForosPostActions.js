import { useCallback, useEffect } from "react";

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
  onPostRouteChange,
  onOpinionRouteChange,
  onNewsRouteChange,
  closeFeedDetail,
}) {
  const handleSelectOpinion = useCallback(
    (opinion) => {
      if (!opinion) {
        return;
      }
      onOpinionRouteChange?.(opinion.id);
      openOpinionDetail(opinion.id);
      setSelectedNewsId(null);
      rememberForosState({ selectedPostId: null, selectedOpinionId: opinion.id, selectedNewsId: null });
    },
    [onOpinionRouteChange, openOpinionDetail, rememberForosState, setSelectedNewsId]
  );

  useEffect(
    () =>
      registerInteractionHandlers({
        openOpinionDetail: (opinion) => {
          if (!opinion?.id) return;
          handleSelectOpinion(opinion);
        },
      }),
    [handleSelectOpinion, registerInteractionHandlers]
  );

  const handleSelectHomeFeedPost = useCallback(
    (post) => {
      if (!post?.id) {
        return;
      }
      onPostRouteChange?.(post.id);
      openPostDetail(post.id);
      rememberForosState({ selectedPostId: post.id, selectedOpinionId: null, selectedNewsId: null });
    },
    [onPostRouteChange, openPostDetail, rememberForosState]
  );

  const handleCloseHomeFeedPostDetail = useCallback(() => {
    if (typeof closeFeedDetail === "function") {
      closeFeedDetail({ fallbackPath: "/foros" });
    } else {
      onPostRouteChange?.(null);
    }
    closePostDetail();
    rememberForosState({ selectedPostId: null });
  }, [closeFeedDetail, closePostDetail, onPostRouteChange, rememberForosState]);

  useEffect(() => {
    if (activeForum || activeTab !== "inicio") {
      return undefined;
    }

    return registerInteractionHandlers({
      openPostDetail: (post) => {
        if (!post?.id) return;
        handleSelectHomeFeedPost(post);
      },
    });
  }, [activeForum, activeTab, handleSelectHomeFeedPost, registerInteractionHandlers]);

  const handleCloseOpinionDetail = useCallback(() => {
    closeOpinionDetail();
    rememberForosState({ selectedOpinionId: null });
  }, [closeOpinionDetail, rememberForosState]);

  const handleSelectNews = useCallback(
    (newsItem) => {
      if (!newsItem) {
        return;
      }
      onNewsRouteChange?.(newsItem.id);
      setSelectedNewsId(newsItem.id);
      setSelectedOpinionId(null);
      rememberForosState({ selectedPostId: null, selectedNewsId: newsItem.id, selectedOpinionId: null });
    },
    [onNewsRouteChange, rememberForosState, setSelectedNewsId, setSelectedOpinionId]
  );

  const handleCloseNewsDetail = useCallback(() => {
    onNewsRouteChange?.(null);
    setSelectedNewsId(null);
    rememberForosState({ selectedNewsId: null });
  }, [onNewsRouteChange, rememberForosState, setSelectedNewsId]);

  return {
    handleSelectOpinion,
    handleCloseOpinionDetail,
    handleSelectHomeFeedPost,
    handleCloseHomeFeedPostDetail,
    handleSelectNews,
    handleCloseNewsDetail,
  };
}
