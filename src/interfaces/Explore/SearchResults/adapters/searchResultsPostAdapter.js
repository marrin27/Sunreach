import openPostDetailIfAvailable from "@/application/navigation/bridges/post/openPostDetailIfAvailable";
import { resolvePostMediaOptions } from "@/components/posts/behavior/postBehaviorAdapterUtils";

/**
 * Creates the Search results post behavior contract.
 *
 * Search results remember the current result state and pass an origin path so
 * post detail closes back to the current search route.
 * Routed-only: no local fallback detail handler.
 *
 * @param {Object} config - Search results adapter dependencies.
 * @param {Function} config.openPostDetail - Routed post detail opener.
 * @param {string} config.originPath - Search route origin path.
 * @param {Function} config.rememberSearchState - Search state persistence callback.
 * @returns {Object} Post behavior contract for search news results.
 */
export function createSearchResultsPostBehaviorContract({
  openPostDetail,
  originPath,
  rememberSearchState,
} = {}) {
  const openDetail = (news, options = {}) => {
    if (!news?.id) return null;

    rememberSearchState?.();
    const detailOptions = {
      ...options,
      ...(originPath && !options.originPath ? { originPath } : {}),
    };
    const openedOnRoute = openPostDetailIfAvailable({
      openPostDetail,
      entityType: "news",
      entity: news,
      options: detailOptions,
    });

    return openedOnRoute;
  };

  return {
    mode: "routed",
    entityType: "news",
    onOpenDetail: openDetail,
    onOpenMedia: (news, media, options = {}) =>
      openDetail(news, resolvePostMediaOptions(media, options)),
  };
}