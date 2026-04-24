// Resolución transversal de entidades del feed a partir de repositorios de dominio.
import { buildMockNews } from "../../../shared/repositories/news/selectors";
import { getOpinionById } from "../../../shared/repositories/opinion/selectors";
import { getListsOverview } from "../../../features/lists/repositories/listRepository";
import { getNotificationNews } from "../../../features/notifications/repositories/notificationRepository";
import { getHistoryNews } from "../../../features/history/repositories/historyRepository";
import {
  getAllForos,
  getForoByRouteOrId,
  getForoNewsItems,
  getForoOpinionItems,
  getForoPublications,
} from "../../../features/forums/repositories/forum";
import { getAllProfiles } from "../../../shared/repositories/profile/selectors";

function resolveScopeForumId(scopeContext = null) {
  if (!scopeContext || scopeContext.scopeType !== "forum") return null;

  const forumCandidates = [
    scopeContext?.forum?.id,
    scopeContext?.forum?.routeId,
    scopeContext?.forumId,
    scopeContext?.scopeSegment,
    scopeContext?.forum,
  ].filter(Boolean);

  for (const candidate of forumCandidates) {
    const forum = getForoByRouteOrId(candidate);
    if (forum?.id) return forum.id;
  }

  return null;
}

function getProfileTimelineNews() {
  return getAllProfiles().flatMap((profile) =>
    Array.isArray(profile?.timeline) ? profile.timeline : []
  );
}

export function getCanonicalNewsEntities() {
  return [
    ...buildMockNews(),
    ...getNotificationNews(),
    ...getHistoryNews(),
    ...getProfileTimelineNews(),
  ];
}

function findNewsById(newsId) {
  if (!newsId) return null;

  const newsCollection = getCanonicalNewsEntities();

  for (const news of newsCollection) {
    if (String(news.id) === String(newsId)) return news;

    const pageMatch = (news.pages ?? []).find(
      (page) => String(page.id) === String(newsId)
    );

    if (pageMatch) return pageMatch;
  }

  for (const list of getListsOverview()) {
    const match = (list.news ?? []).find(
      (item) => String(item.id) === String(newsId)
    );
    if (match) return match;
  }

  return null;
}

function findForumNewsById(newsId, options = {}) {
  if (!newsId) return null;

  const scopeForumId = resolveScopeForumId(options.scopeContext ?? options.routeContext);
  const forumIds = scopeForumId
    ? [scopeForumId]
    : getAllForos()
        .map((forum) => forum?.id)
        .filter(Boolean);

  for (const forumId of forumIds) {
    const publicationMatch = (getForoPublications(forumId) ?? []).find((item) => String(item.id) === String(newsId));
    if (publicationMatch) return publicationMatch;

    const groupMatch = (getForoNewsItems(forumId) ?? []).find((item) => String(item.id) === String(newsId));
    if (groupMatch) return groupMatch;
  }

  return null;
}

function findForumOpinionGroupById(opinionId, options = {}) {
  if (!opinionId) return null;

  const scopeForumId = resolveScopeForumId(options.scopeContext ?? options.routeContext);
  const forumIds = scopeForumId
    ? [scopeForumId]
    : getAllForos()
        .map((forum) => forum?.id)
        .filter(Boolean);

  for (const forumId of forumIds) {
    const match = (getForoOpinionItems(forumId) ?? []).find((item) => String(item.id) === String(opinionId));
    if (match) return match;
  }

  return null;
}

export function resolveFeedEntity(type, id, options = {}) {
  if (!type || !id) return null;

  if (type === "news") {
    return findForumNewsById(id, options) ?? findNewsById(id);
  }

  if (type === "opinion") {
    return getOpinionById(id) ?? findForumOpinionGroupById(id, options);
  }

  return null;
}
