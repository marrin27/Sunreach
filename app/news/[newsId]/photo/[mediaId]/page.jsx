import { notFound } from "next/navigation";
import FeedMediaNextPage from "@/application/routeAdapters/feed/FeedMediaNextPage";
import {
  resolveMediaSelection,
  resolveMediaReturnPath,
} from "@/application/routeAdapters/feed/feedMediaRouteUtils";
import { resolveServerRouteProps } from "@/application/routeShell/resolveServerRouteProps";
import { resolveNonMediaReturnTo } from "@/application/routeAdapters/feed/feedNavigationPaths";
import { resolveFeedEntity } from "@/features/feeds/repositories/feedEntityRepository";
import FeedRouteService from "@/features/feeds/routing/feedRouteService";

export default async function NewsMediaPhotoPage({ params, searchParams }) {
  const { params: resolvedParams, searchParams: resolvedSearchParams } = await resolveServerRouteProps({
    params,
    searchParams,
  });
  const newsId = resolvedParams?.newsId;
  const mediaId = resolvedParams?.mediaId;
  const entity = resolveFeedEntity("news", newsId);

  if (!newsId || !mediaId || !entity) {
    notFound();
  }

  const { mediaItems, activeIndex } = resolveMediaSelection({
    entityType: "news",
    entity,
    mediaId,
  });

  if (activeIndex < 0) {
    notFound();
  }

  const fallbackPath = FeedRouteService.buildDetailPath({
    entityType: "news",
    entityId: newsId,
  });
  const returnPath = resolveMediaReturnPath({
    nonMediaReturnTo: resolveNonMediaReturnTo(resolvedSearchParams),
    fallbackPath,
    entityType: "news",
    entityId: newsId,
  });
  const search = new URLSearchParams(resolvedSearchParams ?? {}).toString();

  return (
    <FeedMediaNextPage
      entityType="news"
      entity={entity}
      mediaItems={mediaItems}
      initialActiveIndex={activeIndex}
      returnPath={returnPath}
      search={search}
    />
  );
}
