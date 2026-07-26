import FeedMediaBrowserPage from "@/application/navigation/bridges/feed/FeedMediaBrowserPage";
import { resolveFeedRouteEntity } from "@/features/feeds/repositories";
import { resolveMediaSelection, resolveMediaReturnPath } from "@/application/navigation/bridges/feed/feedMediaRouteUtils";
import { resolveNonMediaReturnTo } from "@/application/navigation/bridges/feed/feedNavigationPaths";
import { ROUTE_PATHS } from "@/application/routing/paths";
import NotFoundPage from "@/interfaces/NotFound";

export default function FeedMediaRoute({ scope, params, searchParams }) {
  const resolvedSearchParams = searchParams ?? {};
  const ownerSlug = params?.ownerSlug;
  const feedType = params?.feedType;
  const publicId = params?.publicId;
  const mediaId = params?.mediaId;
  const resolved = resolveFeedRouteEntity({ scope, ownerSlug, feedType, publicId });

  if (!resolved || !mediaId) {
    return <NotFoundPage />;
  }

  const { mediaItems, activeIndex } = resolveMediaSelection({
    entityType: resolved.entityType,
    entity: resolved.entity,
    mediaId,
  });

  if (!mediaItems.length || activeIndex < 0) {
    return <NotFoundPage />;
  }

  const detailPath = ROUTE_PATHS.feedDetail(scope, ownerSlug, feedType, publicId);
  const returnPath = resolveMediaReturnPath({
    nonMediaReturnTo: resolveNonMediaReturnTo(resolvedSearchParams),
    fallbackPath: detailPath,
    entityType: resolved.entityType,
    entityId: publicId,
  });

  const search = new URLSearchParams(resolvedSearchParams ?? {}).toString();

  return (
    <FeedMediaBrowserPage
      entityType={resolved.entityType}
      entity={resolved.entity}
      mediaItems={mediaItems}
      initialActiveIndex={activeIndex}
      returnPath={returnPath}
      search={search}
    />
  );
}
