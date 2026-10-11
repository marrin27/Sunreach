/**
 * Legacy post entity resolver - DEPRECATED.
 *
 * This file contains the old fallback-heavy implementation.
 * New code should use PostEntityResolver from postEntityResolver.js instead.
 *
 * @deprecated Use PostEntityResolver class with explicit methods:
 *   - resolveScoped(type, id, scopeContext)
 *   - resolveGlobal(type, id)
 *   - resolveByRoute(routeParams)
 */
import { buildMockNews } from "@/features/posts/entities/news/selectors";
import { getOpinionById } from "@/features/posts/entities/opinion/selectors";
import { getListsOverview } from "@/features/lists/repositories/lists.repository";
import { getHistoryNews } from "@/features/history/repositories/history.repository";
import {
  getAllForums,
  getForumByRouteOrId,
  getForumNewsItems,
  getForumOpinionItems,
  getForumPublications,
} from "@/features/forums/repositories";
import { getAllUsers } from "@/features/user/repositories/selectors";
import {
  findPostByIdOrPublicId,
  adaptPostDocumentToUiEntity,
} from "@/features/posts/repositories/postDocument.repository.mock";

// Lazy getter for notification news to avoid circular dependency
let _notificationNewsCache = null;
async function getNotificationNewsLazy() {
  if (_notificationNewsCache !== null) return _notificationNewsCache;
  const { getNotificationNews } = await import("@/features/notifications/repositories/notification.repository");
  _notificationNewsCache = getNotificationNews();
  return _notificationNewsCache;
}

/**
 * Resolves the canonical forum id from a post route scope context.
 *
 * @deprecated Use PostEntityResolver#resolveScoped with scopeContext
 * @param {Object|null} [scopeContext=null] - Route or post scope context.
 * @returns {string|null} Canonical forum id, or null outside forum scope.
 */
export function resolveScopeForumId(scopeContext = null) {
  if (!scopeContext || scopeContext.scopeType !== "forum") return null;

  const forumCandidates = [
    scopeContext?.forum?.id,
    scopeContext?.forum?.routeId,
    scopeContext?.forumId,
    scopeContext?.scopeSegment,
    scopeContext?.forum,
  ].filter(Boolean);

  for (const candidate of forumCandidates) {
    const forum = getForumByRouteOrId(candidate);
    if (forum?.id) return forum.id;
  }

  return null;
}

/**
 * Retrieves news items embedded in canonical user timelines.
 *
 * @deprecated Lists are separate domain - use canonical sources only
 * @returns {Array<Object>} Flattened timeline news from all users.
 */
function getUserTimelineNews() {
  return getAllUsers().flatMap((user) =>
    Array.isArray(user?.timeline) ? user.timeline : []
  );
}

/**
 * Retrieves the broad canonical news pool used by non-forum detail resolution.
 *
 * @deprecated Use PostEntityResolver#resolveGlobal for news
 * @returns {Array<Object>} News records from shared news, history, and users.
 * Note: Notification news excluded to avoid circular dependency; use PostEntityResolver for complete resolution.
 */
export function getCanonicalNewsEntities() {
  return [
    ...buildMockNews(),
    ...getHistoryNews(),
    ...getUserTimelineNews(),
  ];
}

/**
 * Finds a news entity by id across canonical news and list-contained news.
 *
 * @deprecated Use PostEntityResolver#resolveGlobal for news
 * @param {string|number} newsId - News or page id to resolve.
 * @returns {Object|null} Matching news/page record, or null when unresolved.
 */
export function findNewsById(newsId) {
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

/**
 * Finds a forum-scoped news entity or grouped news item by id.
 *
 * @deprecated Use PostEntityResolver#resolveScoped for forum-scoped news
 * @param {string|number} newsId - News or forum group id to resolve.
 * @param {Object} [options={}] - Lookup options containing route or scope context.
 * @returns {Object|null} Matching forum publication/group, or null.
 */
export function findForumNewsById(newsId, options = {}) {
  if (!newsId) return null;

  const scopeForumId = resolveScopeForumId(options.scopeContext ?? options.routeContext);
  const forumIds = scopeForumId
    ? [scopeForumId]
    : getAllForums()
        .map((forum) => forum?.id)
        .filter(Boolean);

  for (const forumId of forumIds) {
    const publicationMatch = (getForumPublications(forumId) ?? []).find((item) => String(item.id) === String(newsId));
    if (publicationMatch) return publicationMatch;

    const groupMatch = (getForumNewsItems(forumId) ?? []).find((item) => String(item.id) === String(newsId));
    if (groupMatch) return groupMatch;
  }

  return null;
}

/**
 * Finds a forum opinion group by id.
 *
 * @deprecated Use PostEntityResolver#resolveScoped for forum-scoped opinions
 * @param {string|number} opinionId - Opinion group id to resolve.
 * @param {Object} [options={}] - Lookup options containing route or scope context.
 * @returns {Object|null} Matching forum opinion group, or null.
 */
export function findForumOpinionGroupById(opinionId, options = {}) {
  if (!opinionId) return null;

  const scopeForumId = resolveScopeForumId(options.scopeContext ?? options.routeContext);
  const forumIds = scopeForumId
    ? [scopeForumId]
    : getAllForums()
        .map((forum) => forum?.id)
        .filter(Boolean);

  for (const forumId of forumIds) {
    const match = (getForumOpinionItems(forumId) ?? []).find((item) => String(item.id) === String(opinionId));
    if (match) return match;
  }

  return null;
}

/**
 * Resolves a post entity by type and id across all supported domains.
 *
 * @deprecated Use PostEntityResolver instead:
 *   - PostEntityResolver#resolveScoped for routed views
 *   - PostEntityResolver#resolveGlobal for search/notifications
 *   - PostEntityResolver#resolveByRoute for deep links
 * @param {string} type - Entity type, currently `news` or `opinion`.
 * @param {string|number} id - Entity id to resolve.
 * @param {Object} [options={}] - Optional route/scope context for scoped lookups.
 * @returns {Object|null} Resolved post entity, or null for unknown types/ids.
 */
export function resolvePostEntity(type, id, options = {}) {
  if (!type || !id) return null;

  const unifiedPost = findPostByIdOrPublicId(type, id);
  if (unifiedPost) {
    return adaptPostDocumentToUiEntity(unifiedPost);
  }

  if (type === "news") {
    return findForumNewsById(id, options) ?? findNewsById(id);
  }

  if (type === "opinion") {
    return getOpinionById(id) ?? findForumOpinionGroupById(id, options);
  }

  return null;
}