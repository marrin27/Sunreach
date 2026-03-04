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
}) {
  const handleSelectOpinion = useCallback(
    (opinion) => {
      if (!opinion) {
        return;
      }
      openOpinionDetail(opinion.id);
      setSelectedNewsId(null);
      rememberForosState({ selectedPostId: null, selectedOpinionId: opinion.id, selectedNewsId: null });
    },
    [openOpinionDetail, rememberForosState, setSelectedNewsId]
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
      openPostDetail(post.id);
      rememberForosState({ selectedPostId: post.id, selectedOpinionId: null, selectedNewsId: null });
    },
    [openPostDetail, rememberForosState]
  );

  const handleCloseHomeFeedPostDetail = useCallback(() => {
    closePostDetail();
    rememberForosState({ selectedPostId: null });
  }, [closePostDetail, rememberForosState]);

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
      setSelectedNewsId(newsItem.id);
      setSelectedOpinionId(null);
      rememberForosState({ selectedPostId: null, selectedNewsId: newsItem.id, selectedOpinionId: null });
    },
    [rememberForosState, setSelectedNewsId, setSelectedOpinionId]
  );

  const handleCloseNewsDetail = useCallback(() => {
    setSelectedNewsId(null);
    rememberForosState({ selectedNewsId: null });
  }, [rememberForosState, setSelectedNewsId]);

  return {
    handleSelectOpinion,
    handleCloseOpinionDetail,
    handleSelectHomeFeedPost,
    handleCloseHomeFeedPostDetail,
    handleSelectNews,
    handleCloseNewsDetail,
  };
}
