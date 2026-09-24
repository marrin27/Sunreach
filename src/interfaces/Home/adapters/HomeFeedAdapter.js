import openFeedDetailIfAvailable from "@/application/navigation/bridges/post/openFeedDetailIfAvailable";
import { resolveFeedMediaOptions } from "@/components/posts/behavior/feedBehaviorAdapterUtils";

/**
 * Creates the Home post behavior contract.
 *
 * Home remembers its current state before opening detail, attempts routed post
 * navigation first, and falls back to local detail state for legacy embedded
 * flows. Contribution opens are preserved through `conversationMode` options.
 *
 * @param {Object} config - Home post adapter dependencies.
 * @param {string} [config.entityType="news"] - Post entity type.
 * @param {Function} config.openFeedDetail - Routed post detail opener.
 * @param {Function} config.rememberHomeState - Home state persistence callback.
 * @param {Function} config.captureDetailReturnSnapshot - Return snapshot callback.
 * @param {Function} config.setSelectedNewsId - Local detail selection setter.
   * @param {Function} config.openContribution - Local contribution opener.
 * @returns {Object} Post behavior contract for Home post items.
 */
export function createHomeFeedBehaviorContract({
  entityType = "news",
  openFeedDetail,
  rememberHomeState,
  captureDetailReturnSnapshot,
  setSelectedNewsId,
  openContribution,
} = {}) {
  const openDetail = (entity, options = {}) => {
    if (!entity?.id) return null;

    rememberHomeState?.();
    captureDetailReturnSnapshot?.(entity);

    const openedOnRoute = openFeedDetailIfAvailable({
      openFeedDetail,
      entityType,
      entity,
      options,
    });

    if (openedOnRoute) return openedOnRoute;

    setSelectedNewsId?.(entity.id);
    if (options?.conversationMode === "contribution") {
      openContribution?.(entity.id);
    }
    return null;
  };

  return {
    mode: "routed",
    entityType,
    onOpenDetail: openDetail,
    onOpenMedia: (entity, media, options = {}) =>
      openDetail(entity, resolveFeedMediaOptions(media, options)),
  };
}
