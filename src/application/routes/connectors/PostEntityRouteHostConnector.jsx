import {
  useClientParams,
  useClientSearchParams,
} from "@/application/routing/clientNavigation";
import PostEntityRoute from "@/application/routes/PostEntityRoute";
import PostMediaRoute from "@/application/routes/PostMediaRoute";

/**
 * Selects detail or media route rendering from URL host parameters.
 *
 * @param {Object} props Host props.
 * @param {string} props.scope Current route scope.
 * @param {boolean} [props.media=false] Whether to render the media route.
 * @returns {import("react").ReactElement} Post detail or media route.
 */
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
