import { notFound } from "next/navigation";
import FeedMediaNextPage from "@/platform/next/routing/next/FeedMediaNextPage";
import {
  resolveMediaSelection,
  resolveMediaReturnPath,
} from "@/platform/next/routing/next/feedMediaRouteUtils";
import { resolveServerRouteProps } from "@/platform/next/routing/next/resolveServerRouteProps";
import { resolveNonMediaReturnTo } from "@/platform/next/routing/next/feedNavigationPaths";
import { resolveFeedEntity } from "@/app/next/repositories/feedEntityRepository";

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

  const fallbackPath = `/news/${encodeURIComponent(newsId)}`;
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
