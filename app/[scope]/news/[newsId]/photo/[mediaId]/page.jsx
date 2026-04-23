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

export default async function ScopedNewsMediaPhotoPage({ params, searchParams }) {
  const { params: resolvedParams, searchParams: resolvedSearchParams } = await resolveServerRouteProps({
    params,
    searchParams,
  });
  const scopeContext = resolveScopeContext(resolvedParams?.scope);
  const newsId = resolvedParams?.newsId;
  const mediaId = resolvedParams?.mediaId;
  const entity = resolveFeedEntity("news", newsId, { scopeContext });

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
  const returnPath = resolveMediaReturnPath({
    nonMediaReturnTo: resolveNonMediaReturnTo(resolvedSearchParams),
    fallbackPath: scopedDetailPath ?? `/news/${encodeURIComponent(newsId)}`,
    entityType: "news",
    entityId: newsId,
    routeContext: scopeContext,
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
