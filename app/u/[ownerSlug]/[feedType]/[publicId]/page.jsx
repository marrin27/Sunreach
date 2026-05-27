import FeedEntityRoute from "@/application/routeAdapters/feed/FeedEntityRoute";

export default function UserFeedDetailPage({ params, searchParams }) {
  return <FeedEntityRoute scope="u" params={params} searchParams={searchParams} />;
}
