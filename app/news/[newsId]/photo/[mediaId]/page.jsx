import { notFound } from "next/navigation";
import FeedMediaNextPage from "../../../../../src/app/next/FeedMediaNextPage";
import {
  resolveMediaSelection,
  resolveMediaReturnPath,
} from "../../../../../src/app/next/feedMediaRouteUtils";
import { resolveFeedEntity } from "../../../../../src/shared/repositories/feedEntityRepository";

export default function NewsMediaPhotoPage({ params, searchParams }) {
  const newsId = params?.newsId;
  const mediaId = params?.mediaId;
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
