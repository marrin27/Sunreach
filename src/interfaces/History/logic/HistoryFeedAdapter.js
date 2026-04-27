import { resolveFeedMediaOptions } from "../../../components/feeds/behavior/feedBehaviorAdapterUtils";

export function createHistoryFeedBehaviorContract({
  entityType = "news",
  openDetail,
} = {}) {
  return {
    mode: "routed",
    entityType,
    onOpenDetail: (entity, options = {}) => openDetail?.(entity, options),
    onOpenMedia: (entity, media, options = {}) =>
      openDetail?.(entity, resolveFeedMediaOptions(media, options)),
  };
}
