import { notFound } from "next/navigation";
import FeedEntityNextPage from "../../../src/app/next/FeedEntityNextPage";
import { resolveFeedEntity } from "../../../src/shared/repositories/feedEntityRepository";

export default function OpinionDetailPage({ params }) {
  const opinionId = params?.opinionId;
  const entity = resolveFeedEntity("opinion", opinionId);

  if (!opinionId || !entity) {
    notFound();
  }

  return <FeedEntityNextPage entityType="opinion" entity={entity} />;
}
