import { notFound } from "next/navigation";
import FeedEntityNextPage from "@/app/next/routing/next/FeedEntityNextPage";
import { resolveServerRouteProps } from "@/app/next/routing/next/resolveServerRouteProps";
import { resolveFeedEntity } from "@/app/next/repositories/feedEntityRepository";
import { resolveDetailBackPathFromSearchParams } from "@/app/next/routing/next/feedNavigationPaths";
import { ROUTE_PATHS } from "@/app/next/routing/helpers/routePaths";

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
