import { notFound } from "next/navigation";
import FeedMediaNextPage from "@/application/routeAdapters/feed/FeedMediaNextPage";
import { resolveServerRouteProps } from "@/application/routeShell/resolveServerRouteProps";
import { resolveFeedRouteEntity } from "@/features/feeds/repositories/feedDocumentRepository";
import { resolveMediaSelection, resolveMediaReturnPath } from "@/application/routeAdapters/feed/feedMediaRouteUtils";
import { resolveNonMediaReturnTo } from "@/application/routeAdapters/feed/feedNavigationPaths";
import { ROUTE_PATHS } from "@/application/navigation/paths";

export default async function FeedMediaRoute({ scope, params, searchParams }) {
  const { params: resolvedParams, searchParams: resolvedSearchParams } = await resolveServerRouteProps({
    params,
    searchParams,
  });

  const ownerSlug = resolvedParams?.ownerSlug;
  const feedType = resolvedParams?.feedType;
  const publicId = resolvedParams?.publicId;
  const mediaId = resolvedParams?.mediaId;
  const resolved = resolveFeedRouteEntity({ scope, ownerSlug, feedType, publicId });

  if (!resolved || !mediaId) {
    notFound();
  }

  const { mediaItems, activeIndex } = resolveMediaSelection({
    entityType: resolved.entityType,
    entity: resolved.entity,
    mediaId,
  });

  if (!mediaItems.length || activeIndex < 0) {
    notFound();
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
    <FeedMediaNextPage
      entityType={resolved.entityType}
      entity={resolved.entity}
      mediaItems={mediaItems}
      initialActiveIndex={activeIndex}
      returnPath={returnPath}
      search={search}
    />
  );
}
