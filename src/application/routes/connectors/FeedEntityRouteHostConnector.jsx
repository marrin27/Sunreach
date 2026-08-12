import { useClientParams, useClientSearchParams } from "@/application/routing/clientNavigation";
import FeedEntityRoute from "@/application/routes/FeedEntityRoute";
import FeedMediaRoute from "@/application/routes/FeedMediaRoute";

export default function FeedEntityRouteHost({ scope, media = false }) {
  const searchParams = useClientSearchParams();
  const params = useClientParams();
  const searchParamsObject = Object.fromEntries(searchParams.entries());

  return media ? (
    <FeedMediaRoute scope={scope} params={params} searchParams={searchParamsObject} />
  ) : (
    <FeedEntityRoute scope={scope} params={params} searchParams={searchParamsObject} />
  );
}
