import openFeedDetailIfAvailable from "../../../app/next/navigation/openFeedDetailIfAvailable";
import { resolveFeedMediaOptions } from "../../../components/feeds/behavior/feedBehaviorAdapterUtils";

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
