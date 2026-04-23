import { notFound } from "next/navigation";
import FeedMediaNextPage from "@/shared/routing/next/FeedMediaNextPage";
import { resolveMediaReturnPath, resolveMediaSelection } from "@/shared/routing/next/feedMediaRouteUtils";
import { resolveServerRouteProps } from "@/shared/routing/next/resolveServerRouteProps";
import { resolveNonMediaReturnTo } from "@/shared/routing/next/feedNavigationPaths";
import {
  buildScopedEntityDetailPath,
  isEntityInsideScope,
  resolveScopeContext,
} from "@/shared/routing/next/scopedRouteUtils";
import { resolveFeedEntity } from "@/shared/repositories/feedEntityRepository";

export default async function ScopedOpinionMediaPhotoPage({ params, searchParams }) {
  const { params: resolvedParams, searchParams: resolvedSearchParams } = await resolveServerRouteProps({
    params,
    searchParams,
  });
  const scopeContext = resolveScopeContext(resolvedParams?.scope);
  const opinionId = resolvedParams?.opinionId;
  const mediaId = resolvedParams?.mediaId;
  const entity = resolveFeedEntity("opinion", opinionId, { scopeContext });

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
  const returnPath = resolveMediaReturnPath({
    nonMediaReturnTo: resolveNonMediaReturnTo(resolvedSearchParams),
    fallbackPath: scopedDetailPath ?? `/opinion/${encodeURIComponent(opinionId)}`,
    entityType: "opinion",
    entityId: opinionId,
    routeContext: scopeContext,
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
