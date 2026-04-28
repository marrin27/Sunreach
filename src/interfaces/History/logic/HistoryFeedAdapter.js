import openFeedDetailIfAvailable from "../../../app/next/navigation/openFeedDetailIfAvailable";
import { resolveFeedMediaOptions } from "../../../components/feeds/behavior/feedBehaviorAdapterUtils";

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
