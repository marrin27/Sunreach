import { notFound } from "next/navigation";
import FeedMediaNextPage from "../../../../../../src/app/next/FeedMediaNextPage";
import { resolveMediaReturnPath, resolveMediaSelection } from "../../../../../../src/app/next/feedMediaRouteUtils";
import {
  buildScopedEntityDetailPath,
  isEntityInsideScope,
  resolveScopeContext,
} from "../../../../../../src/app/next/scopedRouteUtils";
import { resolveFeedEntity } from "../../../../../../src/shared/repositories/feedEntityRepository";

export default function ScopedNewsMediaPhotoPage({ params, searchParams }) {
  const scopeContext = resolveScopeContext(params?.scope);
  const newsId = params?.newsId;
  const mediaId = params?.mediaId;
  const entity = resolveFeedEntity("news", newsId);

  if (!scopeContext || !newsId || !mediaId || !entity || !isEntityInsideScope(scopeContext, entity)) {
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

  const scopedDetailPath = buildScopedEntityDetailPath(scopeContext, "news", newsId);
  const returnPath = resolveMediaReturnPath(searchParams?.returnTo, scopedDetailPath ?? `/news/${encodeURIComponent(newsId)}`);

  return (
    <FeedMediaNextPage
      entity={entity}
      mediaItems={mediaItems}
      initialActiveIndex={activeIndex}
      returnPath={returnPath}
    />
  );
}
