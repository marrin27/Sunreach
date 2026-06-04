import { useParams, useSearchParams } from "react-router-dom";
import FeedEntityRoute from "@/application/routeAdapters/feed/FeedEntityRoute";
import FeedMediaRoute from "@/application/routeAdapters/feed/FeedMediaRoute";

export default function FeedEntityRouteHost({ scope, media = false }) {
  const [searchParams] = useSearchParams();
  const params = useParams();
  const searchParamsObject = Object.fromEntries(searchParams.entries());

  return media ? (
    <FeedMediaRoute scope={scope} params={params} searchParams={searchParamsObject} />
  ) : (
    <FeedEntityRoute scope={scope} params={params} searchParams={searchParamsObject} />
  );
}
