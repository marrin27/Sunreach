import { notFound } from "next/navigation";
import FeedMediaNextPage from "@/app/next/routing/next/FeedMediaNextPage";
import { resolveMediaReturnPath, resolveMediaSelection } from "@/app/next/routing/next/feedMediaRouteUtils";
import { resolveServerRouteProps } from "@/app/next/routing/next/resolveServerRouteProps";
import { resolveNonMediaReturnTo } from "@/app/next/routing/next/feedNavigationPaths";
import {
  buildScopedEntityDetailPath,
  isEntityInsideScope,
  resolveScopeContext,
} from "@/app/next/routing/next/scopedRouteUtils";
import { resolveFeedEntity } from "@/app/next/repositories/feedEntityRepository";
import FeedRouteService from "@/app/next/routing/feedRouteService";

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
    fallbackPath:
      scopedDetailPath ??
      FeedRouteService.buildDetailPath({
        entityType: "opinion",
        entityId: opinionId,
      }),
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
