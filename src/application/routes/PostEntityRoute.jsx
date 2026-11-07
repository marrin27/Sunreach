import { useEffect, useMemo, useState } from "react";
import { useClientSearchParams } from "@/application/routing/clientNavigation";
import PostEntityBrowserPage from "./PostEntityBrowserPage";
import { resolveDetailBackPathFromSearchParams } from "@/application/navigation/bridges/post/postNavigationPaths";
import { ROUTE_PATHS } from "@/application/routing/paths";
import { fetchPostRouteDetail } from "@/features/posts/repositories";
import NotFoundPage from "@/interfaces/NotFound";
import { dbg } from "@/utils/debugPost404";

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
  const routeKey = JSON.stringify([scope, ownerSlug, postType, publicId]);

  useEffect(() => {
    let isMounted = true;
    setStatus("loading");
    dbg("route:load-start", { routeKey, scope, ownerSlug, postType, publicId });

    fetchPostRouteDetail({ scope, ownerSlug, postType, publicId })
      .then((nextResolved) => {
        if (!isMounted) return;
        dbg("route:load-result", {
          routeKey,
          result: nextResolved ? "resolved" : "not-found",
          entityType: nextResolved?.entityType ?? null,
          entity: nextResolved?.entity
            ? {
                id: nextResolved.entity.id ?? null,
                _id: nextResolved.entity._id ?? null,
                publicId: nextResolved.entity.publicId ?? null,
                authorId: nextResolved.entity.authorId ?? null,
                handle: nextResolved.entity.handle ?? null,
                containerType: nextResolved.entity.container?.type ?? null,
                containerId: nextResolved.entity.container?.id ?? null,
              }
            : null,
        });
        if (!nextResolved) {
          dbg("route:not-found", {
            scope,
            ownerSlug,
            postType,
            publicId,
            result: "null",
          });
        }
        setResolved(nextResolved);
        setStatus(nextResolved ? "ready" : "not-found");
      })
      .catch((error) => {
        if (!isMounted) return;
        dbg("route:error", {
          routeKey,
          scope,
          ownerSlug,
          postType,
          publicId,
          status: error?.status ?? error?.response?.status ?? null,
          message: error?.message ?? "Unknown error",
        });
        setResolved(null);
        setStatus(error?.status === 404 ? "not-found" : "error");
      });

    return () => {
      isMounted = false;
    };
  }, [postType, ownerSlug, publicId, retryCount, scope, routeKey]);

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
