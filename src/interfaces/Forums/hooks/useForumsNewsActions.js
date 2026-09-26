import { useCallback, useMemo } from "react";
import { createForumPostBehaviorContract } from "../adapters/ForumPostAdapter";
import { resolveForumRouteContext } from "../routing/forumRouteContext";

/**
 * Builds post behavior handlers for Forum detail news and opinion lists.
 *
 * The hook bridges older local detail selection with the newer post navigation
 * contract. Forum route context is derived before opening so forum-only content
 * keeps forum-scoped URLs.
 *
 * @param {Object} config - Forum post action dependencies.
 * @param {Object|null} config.activeForum - Active forum record.
 * @param {Function} config.closeOpinionDetail - Local opinion close handler.
 * @param {Function} config.closeNewsDetail - Local news close handler.
 * @param {Function} config.openOpinionDetail - Local opinion fallback open handler.
 * @param {Function} config.openNewsDetail - Local news fallback open handler.
 * @param {Function} config.rememberForumsState - Persists Forums view state.
 * @param {Function} config.setSelectedNewsId - Selected news setter.
 * @param {Function} config.setSelectedOpinionId - Selected opinion setter.
 * @param {Function} config.closePostDetail - Post navigation close handler.
 * @param {Function} config.openPostDetail - Post navigation open handler.
 * @returns {Object} Selection handlers and post behavior contracts.
 */
export default function useForumsNewsActions({
  activeForum,
  closeOpinionDetail,
  closeNewsDetail,
  openOpinionDetail,
  openNewsDetail,
  rememberForumsState,
  setSelectedNewsId,
  setSelectedOpinionId,
  closePostDetail,
  openPostDetail,
}) {
  const buildForumRouteContext = useCallback(
    (entity = null) => resolveForumRouteContext({ activeForum, entity }),
    [activeForum]
  );

  const forumOpinionPostBehaviorContract = useMemo(
    () =>
      createForumPostBehaviorContract({
        entityType: "opinion",
        openPostDetail,
        resolveRouteContext: buildForumRouteContext,
        onFallbackDetail: (opinion) => openOpinionDetail(opinion.id),
        afterOpen: (opinion) => {
          setSelectedNewsId(null);
          rememberForumsState({ selectedNewsId: null, selectedOpinionId: opinion.id });
        },
      }),
    [buildForumRouteContext, openPostDetail, openOpinionDetail, rememberForumsState, setSelectedNewsId]
  );

  const handleSelectOpinion = useCallback(
    (opinion, options = {}) => forumOpinionPostBehaviorContract.onOpenDetail(opinion, options),
    [forumOpinionPostBehaviorContract]
  );

  const handleCloseHomePostNewsDetail = useCallback(() => {
    closePostDetail?.();
    closeNewsDetail();
    rememberForumsState({ selectedNewsId: null });
  }, [closePostDetail, closeNewsDetail, rememberForumsState]);

  const handleCloseOpinionDetail = useCallback(() => {
    closeOpinionDetail();
    rememberForumsState({ selectedOpinionId: null });
  }, [closeOpinionDetail, rememberForumsState]);

  const forumNewsPostBehaviorContract = useMemo(
    () =>
      createForumPostBehaviorContract({
        entityType: "news",
        openPostDetail,
        resolveRouteContext: buildForumRouteContext,
        onFallbackDetail: (news) => openNewsDetail(news.id),
        afterOpen: () => {
          setSelectedOpinionId(null);
          setSelectedNewsId(null);
          rememberForumsState({ selectedNewsId: null, selectedOpinionId: null });
        },
      }),
    [
      buildForumRouteContext,
      openPostDetail,
      openNewsDetail,
      rememberForumsState,
      setSelectedNewsId,
      setSelectedOpinionId,
    ]
  );

  const handleSelectNews = useCallback(
    (newsItem, options = {}) => {
      const previewNews = newsItem?.news?.[0] ?? newsItem;
      return forumNewsPostBehaviorContract.onOpenDetail(previewNews, options);
    },
    [forumNewsPostBehaviorContract]
  );

  const handleCloseNewsDetail = useCallback(() => {
    setSelectedNewsId(null);
    rememberForumsState({ selectedNewsId: null });
  }, [rememberForumsState, setSelectedNewsId]);

  return {
    handleSelectOpinion,
    handleCloseOpinionDetail,
    handleCloseHomePostNewsDetail,
    handleSelectNews,
    handleCloseNewsDetail,
    forumOpinionPostBehaviorContract,
    forumNewsPostBehaviorContract,
  };
}
