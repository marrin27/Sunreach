import openPostDetailIfAvailable from "@/application/navigation/bridges/post/openPostDetailIfAvailable";
import { resolvePostMediaOptions } from "@/components/posts/behavior/postBehaviorAdapterUtils";

/**
 * Creates the History post behavior contract.
 *
 * History persists its current state before opening routed post detail.
 * Routed-only: no local fallback detail handler.
 *
 * @param {Object} config - History post adapter dependencies.
 * @param {string} [config.entityType="news"] - Post entity type.
 * @param {Function} config.openPostDetail - Routed post detail opener.
 * @param {Function} config.rememberHistoryState - History state persistence callback.
 * @returns {Object} Post behavior contract for History post items.
 */
export function createHistoryPostBehaviorContract({
  entityType = "news",
  openPostDetail,
  rememberHistoryState,
} = {}) {
  const openDetail = (entity, options = {}) => {
    if (!entity?.id || !entityType) return null;

    rememberHistoryState?.();

    const openedOnRoute = openPostDetailIfAvailable({
      openPostDetail,
      entityType,
      entity,
      options,
    });

    return openedOnRoute;
  };

  return {
    mode: "routed",
    entityType,
    onOpenDetail: openDetail,
    onOpenMedia: (entity, media, options = {}) =>
      openDetail(entity, resolvePostMediaOptions(media, options)),
  };
}