import { notFound } from "next/navigation";
import FeedMediaNextPage from "@/application/routeAdapters/feed/FeedMediaNextPage";
import { resolveMediaReturnPath, resolveMediaSelection } from "@/application/routeAdapters/feed/feedMediaRouteUtils";
import { resolveServerRouteProps } from "@/application/routeShell/resolveServerRouteProps";
import { resolveNonMediaReturnTo } from "@/application/routeAdapters/feed/feedNavigationPaths";
import {
  buildScopedEntityDetailPath,
  isEntityInsideScope,
  resolveScopeContext,
} from "@/application/routeAdapters/scope/scopedRouteUtils";
import { resolveFeedEntity } from "@/features/feeds/repositories/feedEntityRepository";
import FeedRouteService from "@/features/feeds/routing/feedRouteService";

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
