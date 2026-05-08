import { notFound } from "next/navigation";
import FeedEntityNextPage from "@/application/routeAdapters/feed/FeedEntityNextPage";
import { resolveServerRouteProps } from "@/application/routeShell/resolveServerRouteProps";
import { resolveFeedEntity } from "@/features/feeds/repositories/feedEntityRepository";
import { resolveDetailBackPathFromSearchParams } from "@/application/routeAdapters/feed/feedNavigationPaths";
import { ROUTE_PATHS } from "@/application/navigation/paths";

export default async function OpinionDetailPage({ params, searchParams }) {
  const { params: resolvedParams, searchParams: resolvedSearchParams } = await resolveServerRouteProps({
    params,
    searchParams,
  });
  const opinionId = resolvedParams?.opinionId;
  const entity = resolveFeedEntity("opinion", opinionId);

  if (!opinionId || !entity) {
    notFound();
  }

  const fallbackBackPath = resolveDetailBackPathFromSearchParams(resolvedSearchParams, ROUTE_PATHS.home);

  return <FeedEntityNextPage entityType="opinion" entity={entity} fallbackBackPath={fallbackBackPath} />;
}
