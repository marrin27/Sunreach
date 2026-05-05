import { notFound } from "next/navigation";
import FeedEntityNextPage from "@/application/appRouter/feed/FeedEntityNextPage";
import { resolveServerRouteProps } from "@/application/appRouter/shell/resolveServerRouteProps";
import { resolveFeedEntity } from "@/features/feeds/repositories/feedEntityRepository";
import { resolveDetailBackPathFromSearchParams } from "@/application/appRouter/feed/feedNavigationPaths";
import { ROUTE_PATHS } from "@/application/routing/routePaths";

export default async function NewsDetailPage({ params, searchParams }) {
  const { params: resolvedParams, searchParams: resolvedSearchParams } = await resolveServerRouteProps({
    params,
    searchParams,
  });
  const newsId = resolvedParams?.newsId;
  const entity = resolveFeedEntity("news", newsId);

  if (!newsId || !entity) {
    notFound();
  }

  const fallbackBackPath = resolveDetailBackPathFromSearchParams(resolvedSearchParams, ROUTE_PATHS.home);

  return <FeedEntityNextPage entityType="news" entity={entity} fallbackBackPath={fallbackBackPath} />;
}
