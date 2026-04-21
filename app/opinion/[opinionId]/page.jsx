import { notFound } from "next/navigation";
import FeedEntityNextPage from "@/app/next/FeedEntityNextPage";
import { resolveServerRouteProps } from "@/app/next/resolveServerRouteProps";
import { resolveFeedEntity } from "@/shared/repositories/feedEntityRepository";
import { resolveDetailBackPath } from "@/app/next/feedNavigationPaths";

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

  const fallbackBackPath = resolveDetailBackPath({
    nonMediaReturnTo: resolvedSearchParams?.nonMediaReturnTo,
    returnTo: resolvedSearchParams?.returnTo,
    fallbackPath: "/home",
  });

  return <FeedEntityNextPage entityType="opinion" entity={entity} fallbackBackPath={fallbackBackPath} />;
}
