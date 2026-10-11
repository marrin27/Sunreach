import openPostDetailIfAvailable from "@/application/navigation/bridges/post/openPostDetailIfAvailable";
import { resolvePostMediaOptions } from "@/components/posts/behavior/postBehaviorAdapterUtils";

/**
 * Creates the List detail news behavior contract.
 *
 * List detail news opens through routed post detail.
 * Origin path is injected so closing detail returns to the list.
 * Routed-only: no local fallback detail handler.
 *
 * @param {Object} config - List detail adapter dependencies.
 * @param {Function} config.openPostDetail - Routed post detail opener.
 * @param {string} config.originPath - List detail origin path.
 * @returns {Object} Post behavior contract for list detail news.
 */
export function createListDetailPostBehaviorContract({
  openPostDetail,
  originPath,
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