import { useCallback, useMemo } from "react";
import { createForumPostBehaviorContract } from "../adapters/ForumPostAdapter";
import { resolveForumRouteContext } from "../routing/forumRouteContext";

/**
 * Builds post behavior handlers for Forum detail news and opinion lists.
 *
 * Forum route context is derived before opening so forum-only content
 * keeps forum-scoped URLs. Routed-only: no local fallback detail handlers.
 *
 * @param {Object} config - Forum post action dependencies.
 * @param {Object|null} config.activeForum - Active forum record.
 * @param {Function} config.openPostDetail - Post navigation open handler.
 * @param {Function} config.rememberForumsState - Persists Forums view state.
 * @returns {Object} Selection handlers and post behavior contracts.
 */
export default function useForumsNewsActions({
  activeForum,
  openPostDetail,
  rememberForumsState,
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
      }),
    [buildForumRouteContext, openPostDetail]
  );

  const handleSelectOpinion = useCallback(
    (opinion, options = {}) => forumOpinionPostBehaviorContract.onOpenDetail(opinion, options),
    [forumOpinionPostBehaviorContract]
  );

  const handleCloseOpinionDetail = useCallback(() => {}, [rememberForumsState]);

  const forumNewsPostBehaviorContract = useMemo(
    () =>
      createForumPostBehaviorContract({
        entityType: "news",
        openPostDetail,
        resolveRouteContext: buildForumRouteContext,
      }),
    [buildForumRouteContext, openPostDetail]
  );

  const handleSelectNews = useCallback(
    (newsItem, options = {}) => {
      const previewNews = newsItem?.news?.[0] ?? newsItem;
      return forumNewsPostBehaviorContract.onOpenDetail(previewNews, options);
    },
    [forumNewsPostBehaviorContract]
  );

  const handleCloseHomePostNewsDetail = useCallback(() => {}, [rememberForumsState]);

  const handleCloseNewsDetail = useCallback(() => {}, [rememberForumsState]);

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