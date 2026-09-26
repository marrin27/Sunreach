import PostMediaBrowserPage from "./PostMediaBrowserPage";
import { resolvePostRouteEntity } from "@/features/posts/repositories";
import { resolveMediaSelection } from "@/application/navigation/bridges/post/postMediaRouteUtils";
import { sanitizeNonMediaReturnPath } from "@/application/navigation/bridges/post/nonMediaReturnPath";
import { ROUTE_PATHS } from "@/application/routing/paths";
import NotFoundPage from "@/interfaces/NotFound";

export default function PostMediaRoute({ scope, params, searchParams }) {
  const resolvedSearchParams = searchParams ?? {};
  const ownerSlug = params?.ownerSlug;
  const postType = params?.postType;
  const publicId = params?.publicId;
  const mediaId = params?.mediaId;
  const resolved = resolvePostRouteEntity({ scope, ownerSlug, postType, publicId });

  if (!resolved || !mediaId) {
    return <NotFoundPage />;
  }

  const { mediaItems, activeIndex } = resolveMediaSelection({
    entityType: resolved.entityType,
    entity: resolved.entity,
    mediaId,
  });

  if (!mediaItems.length || activeIndex < 0) {
    return <NotFoundPage />;
  }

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
