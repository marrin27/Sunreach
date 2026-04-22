import { notFound } from "next/navigation";
import FeedMediaNextPage from "@/shared/routing/next/FeedMediaNextPage";
import {
  resolveMediaSelection,
  resolveMediaReturnPath,
} from "@/shared/routing/next/feedMediaRouteUtils";
import { resolveServerRouteProps } from "@/shared/routing/next/resolveServerRouteProps";
import { resolveNonMediaReturnTo } from "@/shared/routing/next/feedNavigationPaths";
import { resolveFeedEntity } from "@/shared/repositories/feedEntityRepository";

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
