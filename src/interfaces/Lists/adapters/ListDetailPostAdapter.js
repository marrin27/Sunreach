import openPostDetailIfAvailable from "@/application/navigation/bridges/post/openPostDetailIfAvailable";
import { resolvePostMediaOptions } from "@/components/posts/behavior/postBehaviorAdapterUtils";

/**
 * Creates the List detail news behavior contract.
 *
 * List detail news opens through routed post detail when available and falls
 * back to the local preview handler for embedded rendering. Origin path is
 * injected so closing detail returns to the list.
 *
 * @param {Object} config - List detail adapter dependencies.
 * @param {Function} config.openPostDetail - Routed post detail opener.
 * @param {string} config.originPath - List detail origin path.
 * @param {Function} config.onFallbackDetail - Embedded fallback detail handler.
 * @param {Function} config.afterOpen - Post-open callback.
 * @returns {Object} Post behavior contract for list detail news.
 */
export function createListDetailPostBehaviorContract({
  openPostDetail,
  originPath,
  onFallbackDetail,
  afterOpen,
} = {}) {
  const openDetail = (news, options = {}) => {
    if (!news?.id) return null;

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

    if (!openedOnRoute) {
      onFallbackDetail?.(news, detailOptions);
    }

    afterOpen?.(news, detailOptions, { openedOnRoute });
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
