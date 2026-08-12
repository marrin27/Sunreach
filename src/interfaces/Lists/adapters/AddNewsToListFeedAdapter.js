import openFeedDetailIfAvailable from "@/application/navigation/bridges/feed/openFeedDetailIfAvailable";
import { resolveFeedMediaOptions } from "../../../components/feeds/behavior/feedBehaviorAdapterUtils";

/**
 * Creates the Add-to-list news behavior contract.
 *
 * The primary action previews news inside the add-to-list flow. Media opens can
 * still use routed feed detail so image/video inspection behaves consistently
 * with the rest of the app.
 *
 * @param {Object} config - Add-to-list adapter dependencies.
 * @param {Function} config.openFeedDetail - Routed feed detail opener.
 * @param {string} config.originPath - Add-to-list origin path.
 * @param {Function} config.onPreviewNews - Embedded preview handler.
 * @returns {Object} Embedded behavior contract for selectable news.
 */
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
