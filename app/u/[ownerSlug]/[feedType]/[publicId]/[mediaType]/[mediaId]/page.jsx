import FeedMediaRoute from "@/application/routeAdapters/feed/FeedMediaRoute";

export default function UserFeedMediaPage({ params, searchParams }) {
  return <FeedMediaRoute scope="u" params={params} searchParams={searchParams} />;
}
