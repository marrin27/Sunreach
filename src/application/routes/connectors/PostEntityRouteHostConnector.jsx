import {
  useClientParams,
  useClientSearchParams,
} from "@/application/routing/clientNavigation";
import PostEntityRoute from "@/application/routes/PostEntityRoute";
import PostMediaRoute from "@/application/routes/PostMediaRoute";

export default function PostEntityRouteHost({ scope, media = false }) {
  const searchParams = useClientSearchParams();
  const params = useClientParams();
  const searchParamsObject = Object.fromEntries(searchParams.entries());

  return media ? (
    <PostMediaRoute
      scope={scope}
      params={params}
      searchParams={searchParamsObject}
    />
  ) : (
    <PostEntityRoute
      scope={scope}
      params={params}
      searchParams={searchParamsObject}
    />
  );
}
