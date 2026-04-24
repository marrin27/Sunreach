import { notFound } from "next/navigation";
import FeedEntityNextPage from "@/platform/next/routing/next/FeedEntityNextPage";
import { resolveServerRouteProps } from "@/platform/next/routing/next/resolveServerRouteProps";
import { resolveFeedEntity } from "@/app/next/repositories/feedEntityRepository";
import { resolveDetailBackPathFromSearchParams } from "@/platform/next/routing/next/feedNavigationPaths";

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

  const fallbackBackPath = resolveDetailBackPathFromSearchParams(resolvedSearchParams, "/home");

  return <FeedEntityNextPage entityType="opinion" entity={entity} fallbackBackPath={fallbackBackPath} />;
}
