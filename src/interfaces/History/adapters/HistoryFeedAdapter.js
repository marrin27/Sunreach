import openFeedDetailIfAvailable from "@/application/navigation/bridges/feed/openFeedDetailIfAvailable";
import { resolveFeedMediaOptions } from "../../../components/feeds/behavior/feedBehaviorAdapterUtils";

/**
 * Creates the History feed behavior contract.
 *
 * History persists its current state before opening routed feed detail. If route
 * navigation is unavailable, callers can render an embedded fallback detail.
 *
 * @param {Object} config - History feed adapter dependencies.
 * @param {string} [config.entityType="news"] - Feed entity type.
 * @param {Function} config.openFeedDetail - Routed feed detail opener.
 * @param {Function} config.rememberHistoryState - History state persistence callback.
 * @param {Function} config.onFallbackDetail - Embedded fallback detail handler.
 * @returns {Object} Feed behavior contract for History feed items.
 */
export function createHistoryFeedBehaviorContract({
  entityType = "news",
  openFeedDetail,
  rememberHistoryState,
  onFallbackDetail,
} = {}) {
  const openDetail = (entity, options = {}) => {
    if (!entity?.id || !entityType) return null;

    rememberHistoryState?.();

    const openedOnRoute = openFeedDetailIfAvailable({
      openFeedDetail,
      entityType,
      entity,
      options,
    });

    if (!openedOnRoute) {
      onFallbackDetail?.(entity, options);
    }

    return openedOnRoute;
  };

  return {
    mode: "routed",
    entityType,
    onOpenDetail: openDetail,
    onOpenMedia: (entity, media, options = {}) =>
      openDetail(entity, resolveFeedMediaOptions(media, options)),
  };
}
