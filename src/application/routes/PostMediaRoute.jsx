import { useEffect, useState } from "react";
import PostMediaBrowserPage from "./PostMediaBrowserPage";
import { fetchPostRouteDetail } from "@/features/posts/repositories";
import { resolveMediaSelection } from "@/application/navigation/bridges/post/postMediaRouteUtils";
import { sanitizeNonMediaReturnPath } from "@/application/navigation/bridges/post/nonMediaReturnPath";
import { ROUTE_PATHS } from "@/application/routing/paths";
import NotFoundPage from "@/interfaces/NotFound";

/**
 * Resolves a canonical post media route and renders the media browser.
 *
 * @param {Object} props Route props.
 * @param {string} props.scope User or forum route scope.
 * @param {Object} props.params Canonical route parameters.
 * @param {Object} [props.searchParams={}] Preserved navigation query state.
 * @returns {import("react").ReactElement|null} Media browser or not-found state.
 */
export default function PostMediaRoute({ scope, params, searchParams }) {
  const resolvedSearchParams = searchParams ?? {};
  const ownerSlug = params?.ownerSlug;
  const postType = params?.postType;
  const publicId = params?.publicId;
  const mediaId = params?.mediaId;
  const routeKey = JSON.stringify([scope, ownerSlug, postType, publicId, mediaId]);
  const [routeState, setRouteState] = useState({ status: "loading", resolved: null });

  useEffect(() => {
    let isMounted = true;

    if (!mediaId) {
      setRouteState({ routeKey, status: "not-found", resolved: null });
      return () => {
        isMounted = false;
      };
    }

    setRouteState({ routeKey, status: "loading", resolved: null });
    fetchPostRouteDetail({ scope, ownerSlug, postType, publicId })
      .then((resolved) => {
        if (!isMounted) return;
        if (!resolved) {
          setRouteState({ routeKey, status: "not-found", resolved: null });
          return;
        }

        const selection = resolveMediaSelection({
          entityType: resolved.entityType,
          entity: resolved.entity,
          mediaId,
        });
        if (!selection.mediaItems.length || selection.activeIndex < 0) {
          setRouteState({ routeKey, status: "not-found", resolved: null });
          return;
        }

        setRouteState({
          routeKey,
          status: "ready",
          resolved: { ...resolved, ...selection },
        });
      })
      .catch((error) => {
        if (!isMounted) return;
        // eslint-disable-next-line no-console
        console.warn("Post media route load failed; rendering not-found", error);
        setRouteState({ routeKey, status: "not-found", resolved: null });
      });

    return () => {
      isMounted = false;
    };
  }, [mediaId, ownerSlug, postType, publicId, routeKey, scope]);

  if (routeState.routeKey !== routeKey || routeState.status === "loading") {
    return null;
  }

  const resolved = routeState.resolved;
  if (!resolved) {
    return <NotFoundPage />;
  }

  const { mediaItems, activeIndex } = resolved;

  const detailPath = ROUTE_PATHS.postDetail(scope, ownerSlug, postType, publicId);
  const returnPath = sanitizeNonMediaReturnPath({
    candidatePath: resolvedSearchParams?.nonMediaReturnTo,
    secondaryCandidatePath: resolvedSearchParams?.returnTo,
    fallbackPath: detailPath,
    entityType: resolved.entityType,
    entityId: publicId,
  });

  const search = new URLSearchParams(resolvedSearchParams ?? {}).toString();

  return (
    <PostMediaBrowserPage
      entityType={resolved.entityType}
      entity={resolved.entity}
      mediaItems={mediaItems}
      initialActiveIndex={activeIndex}
      returnPath={returnPath}
      search={search}
    />
  );
}
