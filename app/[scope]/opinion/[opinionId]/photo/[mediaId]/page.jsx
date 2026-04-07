import { notFound } from "next/navigation";
import FeedMediaNextPage from "../../../../../../src/app/next/FeedMediaNextPage";
import { resolveMediaReturnPath, resolveMediaSelection } from "../../../../../../src/app/next/feedMediaRouteUtils";
import {
  buildScopedEntityDetailPath,
  isEntityInsideScope,
  resolveScopeContext,
} from "../../../../../../src/app/next/scopedRouteUtils";
import { resolveFeedEntity } from "../../../../../../src/shared/repositories/feedEntityRepository";

export default function ScopedOpinionMediaPhotoPage({ params, searchParams }) {
  const scopeContext = resolveScopeContext(params?.scope);
  const opinionId = params?.opinionId;
  const mediaId = params?.mediaId;
  const entity = resolveFeedEntity("opinion", opinionId);

  if (!scopeContext || !opinionId || !mediaId || !entity || !isEntityInsideScope(scopeContext, entity)) {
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

  const scopedDetailPath = buildScopedEntityDetailPath(scopeContext, "opinion", opinionId);
  const returnPath = resolveMediaReturnPath(searchParams?.returnTo, scopedDetailPath ?? `/opinion/${encodeURIComponent(opinionId)}`);

  return (
    <FeedMediaNextPage
      entity={entity}
      mediaItems={mediaItems}
      initialActiveIndex={activeIndex}
      returnPath={returnPath}
    />
  );
}
