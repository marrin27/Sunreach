import { notFound } from "next/navigation";
import FeedMediaNextPage from "@/platform/next/routing/next/FeedMediaNextPage";
import {
  resolveMediaSelection,
  resolveMediaReturnPath,
} from "@/platform/next/routing/next/feedMediaRouteUtils";
import { resolveServerRouteProps } from "@/platform/next/routing/next/resolveServerRouteProps";
import { resolveNonMediaReturnTo } from "@/platform/next/routing/next/feedNavigationPaths";
import { resolveFeedEntity } from "@/app/next/repositories/feedEntityRepository";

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

  const fallbackPath = `/opinion/${encodeURIComponent(opinionId)}`;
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
