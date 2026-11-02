import { useEffect, useMemo, useState } from "react";
import { useClientSearchParams } from "@/application/routing/clientNavigation";
import PostEntityBrowserPage from "./PostEntityBrowserPage";
import { resolveDetailBackPathFromSearchParams } from "@/application/navigation/bridges/post/postNavigationPaths";
import { ROUTE_PATHS } from "@/application/routing/paths";
import { fetchPostRouteDetail } from "@/features/posts/repositories";
import NotFoundPage from "@/interfaces/NotFound";

/**
 * Common resolver for canonical post detail routes.
 *
 * It owns the `/u|f/{ownerSlug}/{news|opinion}/{publicId}` contract so route
 * files stay thin and validation is identical for user and forum containers.
 */
export default function PostEntityRoute({ scope, params }) {
  const searchParams = useClientSearchParams();
  const [resolved, setResolved] = useState(null);
  const [status, setStatus] = useState("loading");
  const [retryCount, setRetryCount] = useState(0);
  const ownerSlug = params?.ownerSlug;
  const postType = params?.postType;
  const publicId = params?.publicId;
  const commentId = searchParams.get("comment") ?? null;

  useEffect(() => {
    let isMounted = true;
    setStatus("loading");

    fetchPostRouteDetail({ scope, ownerSlug, postType, publicId })
      .then((nextResolved) => {
        if (!isMounted) return;
        setResolved(nextResolved);
        setStatus(nextResolved ? "ready" : "not-found");
      })
      .catch((error) => {
        if (!isMounted) return;
        setResolved(null);
        setStatus(error?.status === 404 ? "not-found" : "error");
      });

    return () => {
      isMounted = false;
    };
  }, [postType, ownerSlug, publicId, retryCount, scope]);

  const fallbackBackPath = useMemo(
    () => resolveDetailBackPathFromSearchParams(Object.fromEntries(searchParams.entries()), ROUTE_PATHS.home),
    [searchParams]
  );

  if (status === "loading") {
    return null;
  }

  if (status === "error") {
    return (
      <section role="alert">
        <p>Unable to load this post. Please try again.</p>
        <button type="button" onClick={() => setRetryCount((count) => count + 1)}>
          Try again
        </button>
      </section>
    );
  }

  if (!resolved) {
    return <NotFoundPage />;
  }

  return (
    <PostEntityBrowserPage
      entityType={resolved.entityType}
      entity={resolved.entity}
      fallbackBackPath={fallbackBackPath}
      initialSelectedCommentId={commentId}
    />
  );
}
