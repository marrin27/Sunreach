import openPostDetailIfAvailable from "@/application/navigation/bridges/post/openPostDetailIfAvailable";
import { resolvePostMediaOptions } from "@/components/posts/behavior/postBehaviorAdapterUtils";

/**
 * Creates the Home post behavior contract.
 *
 * Home attempts routed post navigation via openPostDetailIfAvailable.
 * No local fallback state — routed-only detail opens.
 *
 * @param {Object} config - Home post adapter dependencies.
 * @param {string} [config.entityType="news"] - Post entity type.
 * @param {Function} config.openPostDetail - Routed post detail opener.
 * @param {Function} config.rememberHomeState - Home state persistence callback.
 * @param {Function} config.updateNewsInCollection - News update callback.
 * @returns {Object} Post behavior contract for Home post items.
 */
export function createHomePostBehaviorContract({
  entityType = "news",
  openPostDetail,
  rememberHomeState,
  updateNewsInCollection,
} = {}) {
  const openDetail = (entity, options = {}) => {
    if (!entity?.id) return null;

    rememberHomeState?.();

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