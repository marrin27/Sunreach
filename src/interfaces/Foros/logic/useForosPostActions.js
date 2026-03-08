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
  closeFeedDetail,
  openFeedDetail,
}) {
  const handleSelectOpinion = useCallback(
    (opinion) => {
      if (!opinion) {
        return;
      }
      openFeedDetail?.({ entityType: "opinion", entity: opinion });
      openOpinionDetail(opinion.id);
      setSelectedNewsId(null);
      rememberForosState({ selectedPostId: null, selectedOpinionId: opinion.id, selectedNewsId: null });
    },
    [openFeedDetail, openOpinionDetail, rememberForosState, setSelectedNewsId]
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
      openFeedDetail?.({ entityType: "post", entity: post });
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
      openFeedDetail?.({ entityType: "news", entity: newsItem });
      setSelectedNewsId(newsItem.id);
      setSelectedOpinionId(null);
      rememberForosState({ selectedPostId: null, selectedNewsId: newsItem.id, selectedOpinionId: null });
    },
    [openFeedDetail, rememberForosState, setSelectedNewsId, setSelectedOpinionId]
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
