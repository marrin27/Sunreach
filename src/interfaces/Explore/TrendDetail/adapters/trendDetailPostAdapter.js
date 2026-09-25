import openFeedDetailIfAvailable from "@/application/navigation/bridges/post/openPostDetailIfAvailable";
import { resolveFeedMediaOptions } from "@/components/posts/behavior/feedBehaviorAdapterUtils";

/**
 * Creates the Trend detail post behavior contract.
 *
 * Trend detail persists its state, runs an optional pre-open hook, and injects
 * origin path data before opening routed news detail.
 *
 * @param {Object} config - Trend detail adapter dependencies.
 * @param {Function} config.openFeedDetail - Routed post detail opener.
 * @param {string} config.originPath - Trend detail origin path.
 * @param {Function} config.rememberTrendState - Trend state persistence callback.
 * @param {Function} config.onFallbackDetail - Embedded fallback detail handler.
 * @param {Function} config.beforeOpen - Optional pre-open callback.
 * @returns {Object} Post behavior contract for Trend detail news.
 */
export function createTrendDetailFeedBehaviorContract({
  openFeedDetail,
  originPath,
  rememberTrendState,
  onFallbackDetail,
  beforeOpen,
} = {}) {
  const openDetail = (news, options = {}) => {
    if (!news?.id) return null;

    rememberTrendState?.();
    beforeOpen?.(news, options);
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
