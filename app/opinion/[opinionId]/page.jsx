import { notFound } from "next/navigation";
import FeedEntityNextPage from "../../../src/app/next/FeedEntityNextPage";
import { resolveFeedEntity } from "../../../src/shared/repositories/feedEntityRepository";
import { resolveSafeReturnPath } from "../../../src/shared/navigation/nextNavigationContract";

export default function OpinionDetailPage({ params, searchParams }) {
  const opinionId = params?.opinionId;
  const entity = resolveFeedEntity("opinion", opinionId);

  if (!opinionId || !entity) {
    notFound();
  }

  const fallbackBackPath = resolveSafeReturnPath(searchParams?.returnTo, "/home");

  return <FeedEntityNextPage entityType="opinion" entity={entity} fallbackBackPath={fallbackBackPath} />;
}
