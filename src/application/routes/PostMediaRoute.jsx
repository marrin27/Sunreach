import { useEffect, useState } from "react";
import PostMediaBrowserPage from "./PostMediaBrowserPage";
import { fetchPostRouteDetail } from "@/features/posts/repositories";
import { resolveMediaSelection } from "@/application/navigation/bridges/post/postMediaRouteUtils";
import { sanitizeNonMediaReturnPath } from "@/application/navigation/bridges/post/nonMediaReturnPath";
import { ROUTE_PATHS } from "@/application/routing/paths";
import NotFoundPage from "@/interfaces/NotFound";
import { dbg } from "@/utils/debugPost404";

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
    dbg("media-route:load-start", {
      routeKey,
      scope,
      ownerSlug,
      postType,
      publicId,
      mediaId,
    });

    if (!mediaId) {
      dbg("media-route:not-found", { routeKey, reason: "missing-media-id" });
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
          dbg("media-route:not-found", { routeKey, reason: "post-not-resolved" });
          setRouteState({ routeKey, status: "not-found", resolved: null });
          return;
        }

        const selection = resolveMediaSelection({
          entityType: resolved.entityType,
          entity: resolved.entity,
          mediaId,
        });
        if (!selection.mediaItems.length || selection.activeIndex < 0) {
          dbg("media-route:not-found", {
            routeKey,
            reason: "media-not-resolved",
            entityType: resolved.entityType,
            entityId: resolved.entity?.id ?? null,
            requestedMediaId: mediaId,
            availableMediaIds: selection.mediaItems.map((item) => item.id),
            activeIndex: selection.activeIndex,
          });
          setRouteState({ routeKey, status: "not-found", resolved: null });
          return;
        }

        dbg("media-route:resolved", {
          routeKey,
          entityType: resolved.entityType,
          entityId: resolved.entity?.id ?? null,
          requestedMediaId: mediaId,
          availableMediaIds: selection.mediaItems.map((item) => item.id),
          activeIndex: selection.activeIndex,
        });
        setRouteState({
          routeKey,
          status: "ready",
          resolved: { ...resolved, ...selection },
        });
      })
      .catch((error) => {
        if (!isMounted) return;
        dbg("media-route:error", {
          routeKey,
          status: error?.status ?? error?.response?.status ?? null,
          message: error?.message ?? "Unknown error",
          payload:
            typeof error?.payload?.detail === "string"
              ? error.payload.detail
              : null,
        });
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
