import openFeedDetailIfAvailable from "../../../../shared/navigation/openFeedDetailIfAvailable";
import { resolveFeedMediaOptions } from "../../../../components/feeds/behavior/feedBehaviorAdapterUtils";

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
