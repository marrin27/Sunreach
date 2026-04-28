import { notFound } from "next/navigation";
import FeedMediaNextPage from "@/app/next/routing/next/FeedMediaNextPage";
import {
  resolveMediaSelection,
  resolveMediaReturnPath,
} from "@/app/next/routing/next/feedMediaRouteUtils";
import { resolveServerRouteProps } from "@/app/next/routing/next/resolveServerRouteProps";
import { resolveNonMediaReturnTo } from "@/app/next/routing/next/feedNavigationPaths";
import { resolveFeedEntity } from "@/app/next/repositories/feedEntityRepository";
import FeedRouteService from "@/app/next/routing/feedRouteService";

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
