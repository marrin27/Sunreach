import { useCallback, useMemo } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import { FeedDetailPanel, OpinionDetailPanel } from "../../components/feeds";
import { buildMockPosts } from "../../shared/api/mocks/posts.mock";
import { getOpinionById } from "../../shared/data/opinions";
import { LISTS_OVERVIEW } from "../../shared/data/lists";
import { getForoNewsItems, getForoOpinionItems, getForosForTab } from "../../interfaces/Foros/data";
import { notificationPosts } from "../../interfaces/Notificaciones/Notificaciones.data";
import { buildProfilePath } from "../router/routeHelpers";
import { ViewStateScopeProvider } from "../../shared/contexts/ViewStateScopeContext";
import usePageMemory from "../state/usePageMemory";
import { buildViewStateScopeValue } from "../../shared/contexts/viewStateScope.helpers";
import NotFoundPage from "../../interfaces/NotFound";

const FEED_DEBUG_PREFIX = "[feed-debug][route]";

function logFeedDebug(step, payload) {
  if (process.env.NODE_ENV === "production") return;
  console.log(`${FEED_DEBUG_PREFIX} ${step}`, payload);
}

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

function findForumNewsGroupById(newsId) {
  const forumTabs = ["inicio", "mis-foros", "sugeridos"];
  const forumIds = new Set(
    forumTabs.flatMap((tabId) => (getForosForTab(tabId) ?? []).map((forum) => forum?.id).filter(Boolean))
  );

  for (const forumId of forumIds) {
    const match = (getForoNewsItems(forumId) ?? []).find((item) => String(item.id) === String(newsId));
    if (match) return match;
  }

  return null;
}

function findForumOpinionGroupById(opinionId) {
  const forumTabs = ["inicio", "mis-foros", "sugeridos"];
  const forumIds = new Set(
    forumTabs.flatMap((tabId) => (getForosForTab(tabId) ?? []).map((forum) => forum?.id).filter(Boolean))
  );

  for (const forumId of forumIds) {
    const match = (getForoOpinionItems(forumId) ?? []).find((item) => String(item.id) === String(opinionId));
    if (match) return match;
  }

  return null;
}

function resolveEntity(type, id) {
  if (type === "post") return findPostById(id);
  if (type === "opinion") {
    const profileOpinion = getOpinionById(id);
    const forumOpinion = findForumOpinionGroupById(id);
    logFeedDebug("resolveEntity:opinion", {
      id,
      profileOpinionFound: Boolean(profileOpinion),
      forumOpinionFound: Boolean(forumOpinion),
      profileOpinionKeys: profileOpinion ? Object.keys(profileOpinion).slice(0, 20) : [],
      forumOpinionKeys: forumOpinion ? Object.keys(forumOpinion).slice(0, 20) : [],
    });
    return profileOpinion ?? forumOpinion;
  }
  if (type === "news") return findPostById(id) ?? findForumNewsGroupById(id);
  return null;
}

export default function FeedEntityRoute({ entityType }) {
  const navigate = useNavigate();
  const location = useLocation();
  const params = useParams();

  const entityId = params.postId ?? params.opinionId ?? params.newsId;
  const pageKey = `feed:${entityType}:${entityId}`;
  const { memory, remember } = usePageMemory(pageKey, {});
  const routeEntity = useMemo(() => {
    if (location.state?.feedEntity && typeof location.state.feedEntity === "object") {
      return location.state.feedEntity;
    }

    return null;
  }, [location.state]);

  const entity = useMemo(() => routeEntity ?? resolveEntity(entityType, entityId), [
    entityId,
    entityType,
    routeEntity,
  ]);

  logFeedDebug("render", {
    entityType,
    params,
    entityId,
    pathname: location.pathname,
    hasRouteEntity: Boolean(routeEntity),
    routeEntityId: routeEntity?.id ?? null,
    resolvedEntityId: entity?.id ?? null,
    hasEntity: Boolean(entity),
    locationState: location.state ?? null,
  });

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
    logFeedDebug("render:not-found", {
      entityType,
      entityId,
      hasEntity: Boolean(entity),
      routeEntity,
    });
    return <NotFoundPage />;
  }

  return (
    <ViewStateScopeProvider value={buildViewStateScopeValue({ routeKey: pageKey, memory, onRememberState: remember })}>
      {entityType === "opinion" ? (
        <OpinionDetailPanel
          opinion={entity}
          onBack={handleBack}
          onOpenProfile={handleOpenProfile}
        />
      ) : (
        <FeedDetailPanel
          item={entity}
          onBack={handleBack}
          onOpenProfile={handleOpenProfile}
          onCreateComment={() => {}}
          onPostUpdate={() => {}}
          onEditPost={() => {}}
        />
      )}
    </ViewStateScopeProvider>
  );
}
