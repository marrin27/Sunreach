import openFeedDetailIfAvailable from "../../../app/next/navigation/openFeedDetailIfAvailable";
import { resolveFeedMediaOptions } from "../../../components/feeds/behavior/feedBehaviorAdapterUtils";

export function createAddNewsToListFeedBehaviorContract({
  openFeedDetail,
  originPath,
  onPreviewNews,
} = {}) {
  const openPreview = (news, options = {}) => {
    if (!news?.id) return null;

    onPreviewNews?.(news, options);
    return null;
  };

  const openMedia = (news, media, options = {}) => {
    if (!news?.id) return null;

    const detailOptions = {
      ...resolveFeedMediaOptions(media, options),
      ...(originPath && !options.originPath ? { originPath } : {}),
    };
    const openedOnRoute = openFeedDetailIfAvailable({
      openFeedDetail,
      entityType: "news",
      entity: news,
      options: detailOptions,
    });

    if (!openedOnRoute) {
      onPreviewNews?.(news, detailOptions);
    }

    return openedOnRoute;
  };

  return {
    mode: "embedded",
    entityType: "news",
    onOpenDetail: openPreview,
    onOpenMedia: openMedia,
  };
}
