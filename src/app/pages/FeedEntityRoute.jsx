import { useMemo } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import { FeedDetailPanel } from "../../components/feeds";
import { buildMockPosts } from "../../shared/api/mocks/posts.mock";
import { getOpinionById } from "../../shared/data/opinions";
import { LISTS_OVERVIEW } from "../../shared/data/lists";

function findPostById(postId) {
  const posts = buildMockPosts();
  for (const post of posts) {
    if (String(post.id) === String(postId)) return post;
    const pageMatch = (post.pages ?? []).find((page) => String(page.id) === String(postId));
    if (pageMatch) return pageMatch;
  }
  for (const list of LISTS_OVERVIEW) {
    const match = (list.posts ?? []).find((post) => String(post.id) === String(postId));
    if (match) return match;
  }
  return null;
}

function resolveEntity(type, id) {
  if (type === "post") return findPostById(id);
  if (type === "opinion") return getOpinionById(id);
  if (type === "news") return findPostById(id);
  return null;
}

export default function FeedEntityRoute({ entityType }) {
  const params = useParams();
  const navigate = useNavigate();
  const location = useLocation();

  const entityId = params.postId ?? params.opinionId ?? params.newsId;
  const entity = useMemo(() => resolveEntity(entityType, entityId), [entityId, entityType]);

  if (!entity) {
    return null;
  }

  return (
    <FeedDetailPanel
      item={entity}
      onBack={() => {
        if (location.state?.backgroundLocation) {
          navigate(-1);
          return;
        }
        navigate(location.state?.returnTo ?? "/home", { replace: true });
      }}
      onOpenProfile={(profile) => {
        if (profile?.handle) navigate(`/${String(profile.handle).replace(/^@+/, "")}`);
      }}
      onCreateComment={() => {}}
      onPostUpdate={() => {}}
      onEditPost={() => {}}
    />
  );
}
