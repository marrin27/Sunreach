import openFeedDetailIfAvailable from "../../../app/next/navigation/openFeedDetailIfAvailable";
import { resolveFeedMediaOptions } from "../../../components/feeds/behavior/feedBehaviorAdapterUtils";

export function createHomeFeedBehaviorContract({
  entityType = "news",
  openFeedDetail,
  rememberHomeState,
  captureDetailReturnSnapshot,
  setSelectedNewsId,
  openDiscussion,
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
    if (options?.conversationMode === "discursion") {
      openDiscussion?.(entity.id);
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
