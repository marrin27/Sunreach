import { notFound } from "next/navigation";
import FeedMediaNextPage from "@/application/appRouter/feed/FeedMediaNextPage";
import {
  resolveMediaSelection,
  resolveMediaReturnPath,
} from "@/application/appRouter/feed/feedMediaRouteUtils";
import { resolveServerRouteProps } from "@/application/appRouter/shell/resolveServerRouteProps";
import { resolveNonMediaReturnTo } from "@/application/appRouter/feed/feedNavigationPaths";
import { resolveFeedEntity } from "@/features/feeds/repositories/feedEntityRepository";
import FeedRouteService from "@/features/feeds/routing/feedRouteService";

export default async function OpinionMediaPhotoPage({ params, searchParams }) {
  const { params: resolvedParams, searchParams: resolvedSearchParams } = await resolveServerRouteProps({
    params,
    searchParams,
  });
  const opinionId = resolvedParams?.opinionId;
  const mediaId = resolvedParams?.mediaId;
  const entity = resolveFeedEntity("opinion", opinionId);

  if (!opinionId || !mediaId || !entity) {
    notFound();
  }

  const { mediaItems, activeIndex } = resolveMediaSelection({
    entityType: "opinion",
    entity,
    mediaId,
  });

  if (activeIndex < 0) {
    notFound();
  }

  const fallbackPath = FeedRouteService.buildDetailPath({
    entityType: "opinion",
    entityId: opinionId,
  });
  const returnPath = resolveMediaReturnPath({
    nonMediaReturnTo: resolveNonMediaReturnTo(resolvedSearchParams),
    fallbackPath,
    entityType: "opinion",
    entityId: opinionId,
  });
  const search = new URLSearchParams(resolvedSearchParams ?? {}).toString();

  return (
    <FeedMediaNextPage
      entityType="opinion"
      entity={entity}
      mediaItems={mediaItems}
      initialActiveIndex={activeIndex}
      returnPath={returnPath}
      search={search}
    />
  );
}
