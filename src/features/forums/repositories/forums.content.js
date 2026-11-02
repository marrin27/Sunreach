import { getCurrentUser } from "@/features/user/repositories/currentUser";
import { resolveUserByHandle } from "../../user/repositories/selectors";
import { getOpinionsByForumId } from "../../posts/entities/opinion/selectors";
import { isArrayPayload, isObjectPayload, resolveApiOrMock } from "@/api/apiRepository";
import {
  annotateOpinionWithRole,
  annotateNewsWithRole,
  annotateRelativeDate,
  getForumMemberRoleMap,
  nowIso,
  sortByPostedAtDesc,
  getForumGroupTitle,
} from "./forums.helpers";
import {
  FORUM_DRAFT_COMMUNICATIONS,
  FORUM_DRAFT_OPINIONS,
  FORUM_DRAFT_PUBLICATIONS,
  FORUM_NEWS_GROUP_SIZE,
  FORUM_ROLE,
} from "./forums.mock";
import { getForumById, getForumRoleForHandle } from "./forums.selectors";
import { filterPublicPosts, isPublicPost } from "@/features/posts/model/postVisibility";

function filterForumGroups(groups, itemsKey, countKey) {
  return groups
    .map((group) => {
      const items = filterPublicPosts(Array.isArray(group?.[itemsKey]) ? group[itemsKey] : []);
      return { ...group, [itemsKey]: items, [countKey]: items.length };
    })
    .filter((group) => group[itemsKey].length > 0);
}

/**
 * Builds the canonical forum metadata attached to forum-scoped post entities.
 *
 * Post routing depends on the compact `forum` object as well as top-level
 * forum ids, so this helper keeps both shapes synchronized.
 *
 * @param {Object|null} [forum=null] - Hydrated forum record, when available.
 * @param {string|null} [fallbackForumId=null] - Id used when the forum cannot be resolved.
 * @returns {Object} Forum metadata fields consumed by post routing and cards.
 */
function buildForumScopeMetadata(forum = null, fallbackForumId = null) {
  const resolvedForumId = forum?.id ?? fallbackForumId ?? null;

  return {
    forumId: resolvedForumId,
    forumName: forum?.title ?? null,
    forumTitle: forum?.title ?? null,
    forum: {
      id: resolvedForumId,
      routeId: forum?.routeId ?? resolvedForumId,
      title: forum?.title ?? null,
      name: forum?.title ?? null,
    },
  };
}

/**
 * Adds forum scope metadata to a post entity without changing missing values.
 *
 * @param {Object|null} entity - Post entity to decorate.
 * @param {Object|null} [forum=null] - Hydrated forum record, when available.
 * @param {string|null} [fallbackForumId=null] - Id used when the forum cannot be resolved.
 * @returns {Object|null} Decorated entity, or the original empty value.
 */
function withForumScopeMetadata(entity, forum = null, fallbackForumId = null) {
  if (!entity) return entity;

  return {
    ...entity,
    ...buildForumScopeMetadata(forum, fallbackForumId),
  };
}

/**
 * Stores a newly composed forum publication in the in-memory draft list.
 *
 * @param {Object} config - Publication config.
 * @param {string} config.forumId - Forum that owns the publication.
 * @param {Object} config.news - News item following the global news contract.
 * @param {boolean} [config.forumOnly=false] - Whether routing must prefer forum scope.
 * @returns {Object|null} Stored draft publication, or null when required data is missing.
 */
export const publishForumDraftPublication = ({ forumId, news, forumOnly = false } = {}) => {
  if (!forumId || !news?.id) {
    return null;
  }

  const entry = { ...news, forumId, forumOnly: Boolean(forumOnly) };
  FORUM_DRAFT_PUBLICATIONS.unshift(entry);
  return entry;
};

/**
 * Stores a newly composed forum opinion in the in-memory draft list.
 *
 * @param {Object} config - Opinion config.
 * @param {string} config.forumId - Forum that owns the opinion.
 * @param {Object} config.opinion - Opinion-like item following the post contract.
 * @param {boolean} [config.forumOnly=false] - Whether routing must prefer forum scope.
 * @returns {Object|null} Stored draft opinion, or null when required data is missing.
 */
export const publishForumDraftOpinion = ({ forumId, opinion, forumOnly = false } = {}) => {
  if (!forumId || !opinion?.id) {
    return null;
  }

  const entry = { ...opinion, forumId, forumOnly: Boolean(forumOnly) };
  FORUM_DRAFT_OPINIONS.unshift(entry);
  return entry;
};

/**
 * Retrieves all opinions attached to a forum.
 *
 * Draft opinions are merged with repository-backed opinions, annotated with
 * author forum roles, and sorted newest first.
 *
 * @param {string} forumId - Canonical forum id.
 * @returns {Array<Object>} Opinion-like records for the forum.
 */
export const getForumOpinions = (forumId) => {
  const forum = getForumById(forumId);
  const roleMap = getForumMemberRoleMap(forum, FORUM_ROLE.MEMBER);
  const baseOpinions = getOpinionsByForumId(forumId);
  const draftOpinions = FORUM_DRAFT_OPINIONS.filter(
    (entry) => entry.forumId === forumId && isPublicPost(entry)
  );

  return filterPublicPosts([...draftOpinions, ...baseOpinions])
    .map((opinion) => annotateOpinionWithRole(opinion, roleMap))
    .sort(sortByPostedAtDesc);
};

/**
 * Retrieves forum opinions from the backend or mock repository.
 *
 * @param {string} forumId Canonical forum id.
 * @returns {Promise<Array<Object>>} Forum opinion records.
 */
export const listForumOpinions = (forumId) =>
  resolveApiOrMock({
    path: `/forums/${encodeURIComponent(forumId ?? "")}/opinions`,
    mockResolver: () => getForumOpinions(forumId),
    validate: isArrayPayload,
    domain: "forums",
  }).then(filterPublicPosts);

/**
 * Retrieves forum publications from member timelines and draft entries.
 *
 * Member timeline items are deduplicated by news id, enriched with forum scope
 * metadata, and annotated with forum role information for cards and detail views.
 *
 * @param {string} forumId - Canonical forum id.
 * @returns {Array<Object>} Newest-first news records scoped to the forum.
 */
export const getForumPublications = (forumId) => {
  const forum = getForumById(forumId);
  if (!forum) {
    return [];
  }

  const publicationsIndex = new Map();
  const roleMap = getForumMemberRoleMap(forum, FORUM_ROLE.MEMBER);

  forum.members.forEach((member) => {
    const user = member.user ?? resolveUserByHandle(member.handle, { allowFallback: true });
    const timeline = Array.isArray(user?.timeline) ? user.timeline : [];
    timeline.forEach((news) => {
      if (!news?.id || !isPublicPost(news) || publicationsIndex.has(news.id)) {
        return;
      }
      publicationsIndex.set(
        news.id,
        withForumScopeMetadata(
          annotateNewsWithRole(
            {
              ...news,
              forumId,
            },
            roleMap
          ),
          forum,
          forumId
        )
      );
    });
  });

  FORUM_DRAFT_PUBLICATIONS.filter(
    (entry) => entry.forumId === forumId && isPublicPost(entry)
  ).forEach((entry) => {
    if (!entry?.id || publicationsIndex.has(entry.id)) {
      return;
    }
    publicationsIndex.set(
      entry.id,
      withForumScopeMetadata(annotateNewsWithRole(entry, roleMap), forum, forumId)
    );
  });

  return Array.from(publicationsIndex.values()).sort(sortByPostedAtDesc);
};

/**
 * Retrieves forum publications from the backend or mock repository.
 *
 * @param {string} forumId Canonical forum id.
 * @returns {Promise<Array<Object>>} Forum publication records.
 */
export const listForumPublications = (forumId) =>
  resolveApiOrMock({
    path: `/forums/${encodeURIComponent(forumId ?? "")}/publications`,
    mockResolver: () => getForumPublications(forumId),
    validate: isArrayPayload,
    domain: "forums",
  }).then(filterPublicPosts);

/**
 * Groups forum items into compact post items for rendering in lanes.
 *
 * Items are filtered by `forumOnlyCheck`, then split into chunks of `groupSize`.
 * Each chunk becomes one group with a title derived from its first item.
 *
 * @param {object} config - Grouping config.
 * @param {string} config.forumId - Forum id for grouping context.
 * @param {Array} config.items - Items to group.
 * @param {number} [config.groupSize=FORUM_NEWS_GROUP_SIZE] - Max items per group.
 * @param {string} config.idPrefix - Prefix for generated group ids.
 * @param {Function} config.getGroupTitle - Title resolver from first item.
 * @param {string} config.countKey - Key name for the item count in each group.
 * @param {string} config.itemsKey - Key name for the items array in each group.
 * @param {Function} [config.forumOnlyCheck=() => true] - Predicate to filter forum-only items.
 * @returns {Array} Array of group objects.
 */
const buildForumGroupedItems = ({
  items = [],
  groupSize = FORUM_NEWS_GROUP_SIZE,
  idPrefix,
  getGroupTitle,
  countKey,
  itemsKey,
  forumOnlyCheck = () => true,
}) => {
  const filteredItems = items.filter(forumOnlyCheck);
  const groups = [];
  for (let i = 0; i < filteredItems.length; i += groupSize) {
    const chunk = filteredItems.slice(i, i + groupSize);
    groups.push({
      id: `${idPrefix}-${Math.floor(i / groupSize)}`,
      title: getGroupTitle(chunk[0]),
      [countKey]: chunk.length,
      [itemsKey]: chunk,
    });
  }
  return groups;
};

/**
 * Groups forum publications into compact post items.
 */
const buildForumNewsItems = (forumId, publications = []) =>
  buildForumGroupedItems({
    forumId,
    items: publications,
    groupSize: FORUM_NEWS_GROUP_SIZE,
    idPrefix: `${forumId}-news`,
    getGroupTitle: (item) => getForumGroupTitle(item, "news"),
    countKey: "newsCount",
    itemsKey: "news",
    forumOnlyCheck: (grouped) => grouped.every((news) => news.forumOnly),
  });

/**
 * Groups forum opinions or communications into compact post items.
 */
const buildForumOpinionItems = (forumId, opinions = []) =>
  buildForumGroupedItems({
    forumId,
    items: opinions,
    groupSize: FORUM_NEWS_GROUP_SIZE,
    idPrefix: `${forumId}-opinion`,
    getGroupTitle: (item) => getForumGroupTitle(item, "opinion"),
    countKey: "opinionCount",
    itemsKey: "opinions",
    forumOnlyCheck: (grouped) => grouped.every((opinion) => opinion.forumOnly),
  });

/**
 * Retrieves grouped forum news items for the Forum detail news tab.
 *
 * @param {string} forumId - Canonical forum id.
 * @returns {Array<Object>} Grouped news items.
 */
export const getForumNewsItems = (forumId) => {
  const publications = getForumPublications(forumId);
  return buildForumNewsItems(forumId, publications);
};

/**
 * Retrieves grouped forum news from the backend or mock repository.
 *
 * @param {string} forumId Canonical forum id.
 * @returns {Promise<Array<Object>>} Grouped forum news records.
 */
export const listForumNewsItems = (forumId) =>
  resolveApiOrMock({
    path: `/forums/${encodeURIComponent(forumId ?? "")}/news`,
    mockResolver: () => getForumNewsItems(forumId),
    validate: isArrayPayload,
    domain: "forums",
  }).then((groups) => filterForumGroups(groups, "news", "newsCount"));

/**
 * Retrieves grouped forum opinion items for the Forum detail opinion tab.
 *
 * @param {string} forumId - Canonical forum id.
 * @returns {Array<Object>} Grouped opinion items.
 */
export const getForumOpinionItems = (forumId) => {
  const opinions = getForumOpinions(forumId);
  return buildForumOpinionItems(forumId, opinions);
};

/**
 * Retrieves grouped forum opinion items from the backend or mock repository.
 *
 * @param {string} forumId Canonical forum id.
 * @returns {Promise<Array<Object>>} Grouped opinion records.
 */
export const listForumOpinionItems = (forumId) =>
  resolveApiOrMock({
    path: `/forums/${encodeURIComponent(forumId ?? "")}/opinion-items`,
    mockResolver: () => getForumOpinionItems(forumId),
    validate: isArrayPayload,
    domain: "forums",
  }).then((groups) => filterForumGroups(groups, "opinions", "opinionCount"));

/**
 * Publishes an official forum communication from an admin or moderator.
 *
 * Communications use the opinion-like post shape because they are displayed in
 * the same Forum detail panel lane, but they are always `forumOnly` entities.
 *
 * @param {Object} config - Communication config.
 * @param {string} config.forumId - Forum that owns the communication.
 * @param {string} [config.actorHandle] - Publishing user handle; defaults to the current user's handle.
 * @param {string} config.context - Communication body text.
 * @returns {Object|null} Created communication, or null when permission fails.
 */
export const publishForumCommunication = ({ forumId, actorHandle = getCurrentUser()?.handle, context } = {}) => {
  const forum = getForumById(forumId);
  const actorRole = getForumRoleForHandle(forumId, actorHandle);
  const author = resolveUserByHandle(actorHandle, { allowFallback: true });
  if (!forum || !author || ![FORUM_ROLE.ADMIN, FORUM_ROLE.MODERATOR].includes(actorRole)) {
    return null;
  }

  const entry = {
    id: `${forumId}-communication-${Date.now()}`,
    context: context?.trim() || `Official communication from ${forum.title}.`,
    publishedAt: nowIso(),
    updatedAt: nowIso(),
    status: "active",
    format: "default",
    createdBy: author,
    displayName: author.displayName,
    handle: author.handle,
    initials: author.initials,
    avatarUrl: author.avatarUrl,
    stats: { replies: 0, retweets: 0, likes: 0, dislikes: 0, views: 0 },
    comments: [],
    forumId,
    forumOnly: true,
  };

  FORUM_DRAFT_COMMUNICATIONS.unshift(entry);
  return entry;
};

/**
 * Retrieves grouped official communications for a forum.
 *
 * @param {string} forumId - Canonical forum id.
 * @returns {Array<Object>} Grouped communication items.
 */
export const getForumCommunicationItems = (forumId) => {
  const forum = getForumById(forumId);
  const roleMap = getForumMemberRoleMap(forum, FORUM_ROLE.MEMBER);
  const entries = FORUM_DRAFT_COMMUNICATIONS.filter((entry) => entry.forumId === forumId).map((entry) =>
    annotateOpinionWithRole(entry, roleMap)
  );
  return buildForumGroupedItems({
    forumId,
    items: entries,
    groupSize: FORUM_NEWS_GROUP_SIZE,
    idPrefix: `${forumId}-communication`,
    getGroupTitle: (item) => getForumGroupTitle(item, "communication"),
    countKey: "opinionCount",
    itemsKey: "opinions",
    forumOnlyCheck: (grouped) => grouped.every((opinion) => opinion.forumOnly),
  });
};

/**
 * Creates a simulated moderation report for forum content.
 *
 * The mock backend does not persist reports yet; returning a generated id keeps
 * UI flows testable without inventing a separate report store.
 *
 * @param {Object} config - Report config.
 * @param {string} config.forumId - Forum where the content lives.
 * @param {string} config.contentId - Reported entity id.
 * @param {string} [config.contentType] - Reported content type label (e.g. "opinion", "noticia"). Must be explicit where possible.
 * @param {string} [config.reporterHandle] - Reporting user handle; defaults to the current user's handle.
 * @returns {Object} Result with `success` and optional `reportId`.
 */
export const reportForumContent = ({
  forumId,
  contentId,
  contentType,
  reporterHandle = getCurrentUser()?.handle,
} = {}) => {
  if (!forumId || !contentId || !reporterHandle || !contentType) return { success: false };
  return { success: true, reportId: `${forumId}-${contentType}-${contentId}-${Date.now()}` };
};

/**
 * Creates a forum content report through the backend or mock repository.
 *
 * @param {Object} payload Report payload.
 * @returns {Promise<Object>} Report result.
 */
export const createForumContentReport = (payload = {}) =>
  resolveApiOrMock({
    path: "/forums/reports",
    mockResolver: () => reportForumContent(payload),
    validate: isObjectPayload,
    domain: "forums",
  });
