import { useCallback, useMemo } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import { FeedDetailPanel } from "../../components/feeds";
import { buildMockPosts } from "../../shared/api/mocks/posts.mock";
import { getOpinionById } from "../../shared/data/opinions";
import { LISTS_OVERVIEW } from "../../shared/data/lists";
import { notificationPosts } from "../../interfaces/Notificaciones/Notificaciones.data";
import { buildProfilePath } from "../router/routeHelpers";
import { ViewStateScopeProvider } from "../../shared/contexts/ViewStateScopeContext";
import usePageMemory from "../state/usePageMemory";
import NotFoundPage from "../../interfaces/NotFound";

function findPostById(postId) {
  const posts = [...buildMockPosts(), ...notificationPosts];

  for (const post of posts) {
    if (String(post.id) === String(postId)) return post;

    const pageMatch = (post.pages ?? []).find(
      (page) => String(page.id) === String(postId)
    );

    if (pageMatch) return pageMatch;
  }

  for (const list of LISTS_OVERVIEW) {
    const match = (list.posts ?? []).find(
      (post) => String(post.id) === String(postId)
    );

    if (match) return match;
  }

  return null;
}

function resolveEntity(type, id, entitySnapshot = null) {
  if (entitySnapshot?.id && String(entitySnapshot.id) === String(id)) return entitySnapshot;
  if (type === "post") return findPostById(id);
  if (type === "opinion") return getOpinionById(id);
  if (type === "news") return findPostById(id);
  return null;
}

export default function FeedEntityRoute({ entityType }) {
  const navigate = useNavigate();
  const location = useLocation();
  const params = useParams();

  const entityId = params.postId ?? params.opinionId ?? params.newsId;
  const pageKey = `feed:${entityType}:${entityId}`;
  const { memory, remember } = usePageMemory(pageKey, {});
  const entitySnapshot = location.state?.entitySnapshot ?? null;
  const entity = useMemo(
    () => resolveEntity(entityType, entityId, entitySnapshot),
    [entityId, entitySnapshot, entityType]
  );

  const handleBack = useCallback(() => {
    const rememberedPath =
      typeof location.state?.nonMediaReturnTo === "string"
        ? location.state.nonMediaReturnTo
        : typeof location.state?.returnTo === "string"
          ? location.state.returnTo
          : null;

    if (rememberedPath) {
      navigate(rememberedPath);
      return;
    }

    navigate(-1);
  }, [location.state, navigate]);

  const handleOpenProfile = useCallback(
    (profile) => {
      if (!profile?.handle) return;
      navigate(buildProfilePath(String(profile.handle).replace(/^@+/, "")));
    },
    [navigate]
  );

  if (!entity || !entityId) {
    return <NotFoundPage />;
  }

  return (
    <ViewStateScopeProvider value={{ routeKey: pageKey, ...memory, onRememberState: remember }}>
      <FeedDetailPanel
        item={entity}
        onBack={handleBack}
        onOpenProfile={handleOpenProfile}
        onCreateComment={() => {}}
        onPostUpdate={() => {}}
        onEditPost={() => {}}
      />
    </ViewStateScopeProvider>
  );
}
