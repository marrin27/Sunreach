import { notFound } from "next/navigation";
import FeedMediaNextPage from "../../../../../src/app/next/FeedMediaNextPage";
import {
  resolveMediaSelection,
  resolveMediaReturnPath,
} from "../../../../../src/app/next/feedMediaRouteUtils";
import { resolveFeedEntity } from "../../../../../src/shared/repositories/feedEntityRepository";

export default function OpinionMediaPhotoPage({ params, searchParams }) {
  const opinionId = params?.opinionId;
  const mediaId = params?.mediaId;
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
