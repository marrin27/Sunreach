import openFeedDetailIfAvailable from "@/application/navigation/bridges/post/openFeedDetailIfAvailable";
import { resolveFeedMediaOptions } from "@/components/posts/behavior/feedBehaviorAdapterUtils";

/**
 * Creates the Search results post behavior contract.
 *
 * Search results remember the current result state and pass an origin path so
 * post detail closes back to the current search route.
 *
 * @param {Object} config - Search results adapter dependencies.
 * @param {Function} config.openFeedDetail - Routed post detail opener.
 * @param {string} config.originPath - Search route origin path.
 * @param {Function} config.rememberSearchState - Search state persistence callback.
 * @param {Function} config.onFallbackDetail - Embedded fallback detail handler.
 * @returns {Object} Post behavior contract for search news results.
 */
export function createSearchResultsFeedBehaviorContract({
  openFeedDetail,
  originPath,
  rememberSearchState,
  onFallbackDetail,
} = {}) {
  const openDetail = (news, options = {}) => {
    if (!news?.id) return null;

    rememberSearchState?.();
    const detailOptions = {
      ...options,
      ...(originPath && !options.originPath ? { originPath } : {}),
    };
    const openedOnRoute = openFeedDetailIfAvailable({
      openFeedDetail,
      entityType: "news",
      entity: news,
      options: detailOptions,
    });

    if (!openedOnRoute) {
      onFallbackDetail?.(news, detailOptions);
    }

    return openedOnRoute;
  };

  return {
    mode: "routed",
    entityType: "news",
    onOpenDetail: openDetail,
    onOpenMedia: (news, media, options = {}) =>
      openDetail(news, resolveFeedMediaOptions(media, options)),
  };
}
