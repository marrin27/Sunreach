import { notFound } from "next/navigation";
import FeedMediaNextPage from "@/app/next/FeedMediaNextPage";
import {
  resolveMediaSelection,
  resolveMediaReturnPath,
} from "@/app/next/feedMediaRouteUtils";
import { resolveFeedEntity } from "@/shared/repositories/feedEntityRepository";

export default async function NewsMediaPhotoPage({ params, searchParams }) {
  const resolvedParams = await params;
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
  const returnPath = resolveMediaReturnPath(searchParams?.returnTo, fallbackPath);

  return (
    <FeedMediaNextPage
      entity={entity}
      mediaItems={mediaItems}
      initialActiveIndex={activeIndex}
      returnPath={returnPath}
    />
  );
}
