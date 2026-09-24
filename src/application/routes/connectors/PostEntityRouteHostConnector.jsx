import { useClientParams, useClientSearchParams } from "@/application/routing/clientNavigation";
import PostEntityRoute from "@/application/routes/PostEntityRoute";
import FeedMediaRoute from "@/application/routes/FeedMediaRoute";

export default function PostEntityRouteHost({ scope, media = false }) {
  const searchParams = useClientSearchParams();
  const params = useClientParams();
  const searchParamsObject = Object.fromEntries(searchParams.entries());

  return media ? (
    <FeedMediaRoute scope={scope} params={params} searchParams={searchParamsObject} />
  ) : (
    <PostEntityRoute scope={scope} params={params} searchParams={searchParamsObject} />
  );
}
