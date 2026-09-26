/**
 * Cross-domain post entity resolver.
 *
 * Post detail routes can be opened from Home, History, Lists, Notifications,
 * User timelines, or Forums. This repository centralizes lookup order so
 * route code does not import every domain dataset directly.
 */
import { buildMockNews } from "@/features/posts/entities/news/selectors";
import { getOpinionById } from "@/features/posts/entities/opinion/selectors";
import { getListsOverview } from "@/features/lists/repositories/lists.repository";
import { getNotificationNews } from "@/features/notifications/repositories/notification.repository";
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
  findFeedByIdOrPublicId,
  adaptFeedDocumentToUiEntity,
} from "@/features/posts/repositories/postDocument.repository.mock";

/**
 * Resolves the canonical forum id from a post route scope context.
 *
 * Forum routes may carry a full forum object, route id, scope segment, or plain
 * forum id depending on which view opened the detail. All variants are resolved
 * through the forum repository to avoid scope drift.
 *
 * @param {Object|null} [scopeContext=null] - Route or post scope context.
 * @returns {string|null} Canonical forum id, or null outside forum scope.
 */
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
    const forum = getForumByRouteOrId(candidate);
    if (forum?.id) return forum.id;
  }

  return null;
}

/**
 * Retrieves news items embedded in canonical user timelines.
 *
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
 * Lists are intentionally searched later because list items may wrap or copy
 * news records and should not override primary news sources. This prevents
 * duplicate or stale data from lists taking precedence over authoritative sources.
 *
 * @returns {Array<Object>} News records from shared news, notifications, history, and users.
 */
export function getCanonicalNewsEntities() {
  return [
    ...buildMockNews(), // Primary shared news dataset
    ...getNotificationNews(), // Notification-embedded news
    ...getHistoryNews(), // User history news
    ...getUserTimelineNews(), // User timeline news
    // Lists excluded here - searched separately to avoid overriding canonical records
  ];
}

/**
 * Finds a news entity by id across canonical news and list-contained news.
 *
 * Multi-page news can be opened by page id, so nested `pages` are checked before
 * falling back to list-contained news. This ensures page-level deep linking works
 * while maintaining news-level fallback.
 *
 * @param {string|number} newsId - News or page id to resolve.
 * @returns {Object|null} Matching news/page record, or null when unresolved.
 */
function findNewsById(newsId) {
  if (!newsId) return null;

  const newsCollection = getCanonicalNewsEntities();

  // Priority 1: Search in canonical news sources (shared news, notifications, history, users)
  for (const news of newsCollection) {
    if (String(news.id) === String(newsId)) return news;

    // Check nested pages within multi-page news for direct page linking
    const pageMatch = (news.pages ?? []).find(
      (page) => String(page.id) === String(newsId)
    );

    if (pageMatch) return pageMatch;
  }

  // Priority 2: Fallback to list-contained news (lists may wrap or copy news records)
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
 * When a forum scope is available, lookup stays inside that forum first. Without
 * scope, every forum is searched so direct URLs can still resolve.
 *
 * @param {string|number} newsId - News or forum group id to resolve.
 * @param {Object} [options={}] - Lookup options containing route or scope context.
 * @returns {Object|null} Matching forum publication/group, or null.
 */
function findForumNewsById(newsId, options = {}) {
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
 * @param {string|number} opinionId - Opinion group id to resolve.
 * @param {Object} [options={}] - Lookup options containing route or scope context.
 * @returns {Object|null} Matching forum opinion group, or null.
 */
function findForumOpinionGroupById(opinionId, options = {}) {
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
 * Forum-scoped news is checked before generic news so `forumOnly` entries keep
 * their forum route context. Opinion lookup supports both global opinions and
 * grouped forum opinion items.
 *
 * @param {string} type - Entity type, currently `news` or `opinion`.
 * @param {string|number} id - Entity id to resolve.
 * @param {Object} [options={}] - Optional route/scope context for scoped lookups.
 * @returns {Object|null} Resolved post entity, or null for unknown types/ids.
 */
export function resolveFeedEntity(type, id, options = {}) {
  if (!type || !id) return null;

  const unifiedFeed = findFeedByIdOrPublicId(type, id);
  if (unifiedFeed) {
    return adaptFeedDocumentToUiEntity(unifiedFeed);
  }

  if (type === "news") {
    return findForumNewsById(id, options) ?? findNewsById(id);
  }

  if (type === "opinion") {
    return getOpinionById(id) ?? findForumOpinionGroupById(id, options);
  }

  return null;
}
