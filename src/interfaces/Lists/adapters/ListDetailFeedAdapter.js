import openFeedDetailIfAvailable from "@/application/navigation/bridges/feed/openFeedDetailIfAvailable";
import { resolveFeedMediaOptions } from "../../../components/feeds/behavior/feedBehaviorAdapterUtils";

/**
 * Creates the List detail news behavior contract.
 *
 * List detail news opens through routed feed detail when available and falls
 * back to the local preview handler for embedded rendering. Origin path is
 * injected so closing detail returns to the list.
 *
 * @param {Object} config - List detail adapter dependencies.
 * @param {Function} config.openFeedDetail - Routed feed detail opener.
 * @param {string} config.originPath - List detail origin path.
 * @param {Function} config.onFallbackDetail - Embedded fallback detail handler.
 * @param {Function} config.afterOpen - Post-open callback.
 * @returns {Object} Feed behavior contract for list detail news.
 */
export function createListDetailFeedBehaviorContract({
  openFeedDetail,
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
    const openedOnRoute = openFeedDetailIfAvailable({
      openFeedDetail,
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
      openDetail(news, resolveFeedMediaOptions(media, options)),
  };
}
