import { notFound } from "next/navigation";
import FeedMediaNextPage from "@/app/next/FeedMediaNextPage";
import {
  resolveMediaSelection,
  resolveMediaReturnPath,
} from "@/app/next/feedMediaRouteUtils";
import { resolveFeedEntity } from "@/shared/repositories/feedEntityRepository";

export default async function OpinionMediaPhotoPage({ params, searchParams }) {
  const resolvedParams = await params;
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
