import { useEffect, useMemo, useState } from "react";
import { useClientSearchParams } from "@/application/routing/clientNavigation";
import PostEntityBrowserPage from "./PostEntityBrowserPage";
import { resolveDetailBackPathFromSearchParams } from "@/application/navigation/bridges/feed/feedNavigationPaths";
import { ROUTE_PATHS } from "@/application/routing/paths";
import { fetchFeedRouteDetail } from "@/features/feeds/repositories";
import NotFoundPage from "@/interfaces/NotFound";

/**
 * Common resolver for canonical feed detail routes.
 *
 * It owns the `/u|f/{ownerSlug}/{news|opinion}/{publicId}` contract so route
 * files stay thin and validation is identical for user and forum containers.
 */
export default function PostEntityRoute({ scope, params }) {
  const searchParams = useClientSearchParams();
  const [resolved, setResolved] = useState(null);
  const [status, setStatus] = useState("loading");
  const ownerSlug = params?.ownerSlug;
  const feedType = params?.feedType;
  const publicId = params?.publicId;

  useEffect(() => {
    let isMounted = true;
    setStatus("loading");

    fetchFeedRouteDetail({ scope, ownerSlug, feedType, publicId })
      .then((nextResolved) => {
        if (!isMounted) return;
        setResolved(nextResolved);
        setStatus(nextResolved ? "ready" : "not-found");
      })
      .catch(() => {
        if (!isMounted) return;
        setResolved(null);
        setStatus("not-found");
      });

    return () => {
      isMounted = false;
    };
  }, [feedType, ownerSlug, publicId, scope]);

  const fallbackBackPath = useMemo(
    () => resolveDetailBackPathFromSearchParams(Object.fromEntries(searchParams.entries()), ROUTE_PATHS.home),
    [searchParams]
  );

  if (status === "loading") {
    return null;
  }

  if (!resolved) {
    return <NotFoundPage />;
  }

  return (
    <PostEntityBrowserPage
      entityType={resolved.entityType}
      entity={resolved.entity}
      fallbackBackPath={fallbackBackPath}
    />
  );
}
