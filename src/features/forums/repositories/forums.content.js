import { CURRENT_PROFILE_HANDLE } from "@/repositories/profile/currentUser";
import { getProfileByHandle } from "../../../repositories/profile/selectors";
import { getOpinionsByForumId } from "../../../repositories/opinion/selectors";
import { isArrayPayload, isObjectPayload, resolveApiOrMock } from "../../../repositories/shared/apiRepository";
import {
  annotateOpinionWithRole,
  annotateNewsWithRole,
  annotateRelativeDate,
  getForumMemberRoleMap,
  nowIso,
  sortByPostedAtDesc,
} from "./forums.helpers";
import {
  FORO_DRAFT_COMMUNICATIONS,
  FORO_DRAFT_OPINIONS,
  FORO_DRAFT_PUBLICATIONS,
  FORO_NEWS_GROUP_SIZE,
  FORUM_ROLE,
} from "./forums.seed";
import { getForoById, getForumRoleForHandle } from "./forums.selectors";

/**
 * Builds the canonical forum metadata attached to forum-scoped feed entities.
 *
 * Feed routing depends on the compact `forum` object as well as top-level
 * forum ids, so this helper keeps both shapes synchronized.
 *
 * @param {Object|null} [forum=null] - Hydrated forum record, when available.
 * @param {string|null} [fallbackForumId=null] - Id used when the forum cannot be resolved.
 * @returns {Object} Forum metadata fields consumed by feed routing and cards.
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
 * Adds forum scope metadata to a feed entity without changing missing values.
 *
 * @param {Object|null} entity - Feed entity to decorate.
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
export const publishForoDraftPublication = ({ forumId, news, forumOnly = false } = {}) => {
  if (!forumId || !news?.id) {
    return null;
  }

  const entry = { ...news, forumId, forumOnly: Boolean(forumOnly) };
  FORO_DRAFT_PUBLICATIONS.unshift(entry);
  return entry;
};

/**
 * Stores a newly composed forum opinion in the in-memory draft list.
 *
 * @param {Object} config - Opinion config.
 * @param {string} config.forumId - Forum that owns the opinion.
 * @param {Object} config.opinion - Opinion-like item following the feed contract.
 * @param {boolean} [config.forumOnly=false] - Whether routing must prefer forum scope.
 * @returns {Object|null} Stored draft opinion, or null when required data is missing.
 */
export const publishForoDraftOpinion = ({ forumId, opinion, forumOnly = false } = {}) => {
  if (!forumId || !opinion?.id) {
    return null;
  }

  const entry = { ...opinion, forumId, forumOnly: Boolean(forumOnly) };
  FORO_DRAFT_OPINIONS.unshift(entry);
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
export const getForoOpinions = (forumId) => {
  const forum = getForoById(forumId);
  const roleMap = getForumMemberRoleMap(forum, FORUM_ROLE.MEMBER);
  const baseOpinions = getOpinionsByForumId(forumId);
  const draftOpinions = FORO_DRAFT_OPINIONS.filter((entry) => entry.forumId === forumId);

  return [...draftOpinions, ...baseOpinions]
    .map((opinion) => annotateOpinionWithRole(opinion, roleMap))
    .sort(sortByPostedAtDesc);
};

/**
 * Retrieves forum opinions from the backend or mock repository.
 *
 * @param {string} forumId Canonical forum id.
 * @returns {Promise<Array<Object>>} Forum opinion records.
 */
export const listForoOpinions = (forumId) =>
  resolveApiOrMock({
    path: `/forums/${encodeURIComponent(forumId ?? "")}/opinions`,
    mockResolver: () => getForoOpinions(forumId),
    validate: isArrayPayload,
    fallbackLabel: "forum opinions",
  });

/**
 * Retrieves forum publications from member timelines and draft entries.
 *
 * Member timeline items are deduplicated by news id, enriched with forum scope
 * metadata, and annotated with forum role information for cards and detail views.
 *
 * @param {string} forumId - Canonical forum id.
 * @returns {Array<Object>} Newest-first news records scoped to the forum.
 */
export const getForoPublications = (forumId) => {
  const forum = getForoById(forumId);
  if (!forum) {
    return [];
  }

  const publicationsIndex = new Map();
  const roleMap = getForumMemberRoleMap(forum, FORUM_ROLE.MEMBER);

  forum.members.forEach((member) => {
    const profile = member.profile ?? getProfileByHandle(member.handle);
    const timeline = Array.isArray(profile?.timeline) ? profile.timeline : [];
    timeline.forEach((news) => {
      if (!news?.id || publicationsIndex.has(news.id)) {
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

  FORO_DRAFT_PUBLICATIONS.filter((entry) => entry.forumId === forumId).forEach((entry) => {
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
export const listForoPublications = (forumId) =>
  resolveApiOrMock({
    path: `/forums/${encodeURIComponent(forumId ?? "")}/publications`,
    mockResolver: () => getForoPublications(forumId),
    validate: isArrayPayload,
    fallbackLabel: "forum publications",
  });

/**
 * Groups forum publications into compact feed items.
 *
 * The Forums detail view renders grouped news blocks, while detail routing still
 * opens the individual news records nested inside each group.
 *
 * @param {string} forumId - Canonical forum id.
 * @param {Array<Object>} [publications=[]] - News records to group.
 * @returns {Array<Object>} Forum news group items.
 */
const buildForoNewsItems = (forumId, publications = []) => {
  if (!forumId || publications.length === 0) {
    return [];
  }

  const items = [];
  const forum = getForoById(forumId);
  for (let index = 0; index < publications.length; index += FORO_NEWS_GROUP_SIZE) {
    const news = publications.slice(index, index + FORO_NEWS_GROUP_SIZE);
    if (!news.length) {
      continue;
    }

    const headline = news[0]?.text ?? "";
    items.push(
      withForumScopeMetadata(
        {
          id: `${forumId}-news-${index + 1}`,
          title: headline,
          news,
          newsCount: news.length,
          relativeDateLabel: annotateRelativeDate(news[0]),
          forumOnly: news.every((news) => news.forumOnly),
        },
        forum,
        forumId
      )
    );
  }

  return items;
};

/**
 * Groups forum opinions or communications into compact feed items.
 *
 * This mirrors news grouping so opinion tabs and official communications share
 * the same list shape expected by Forum detail panels.
 *
 * @param {string} forumId - Canonical forum id or communication namespace id.
 * @param {Array<Object>} [opinions=[]] - Opinion-like records to group.
 * @returns {Array<Object>} Forum opinion group items.
 */
const buildForoOpinionItems = (forumId, opinions = []) => {
  if (!forumId || opinions.length === 0) {
    return [];
  }

  const items = [];
  const forum = getForoById(forumId);
  for (let index = 0; index < opinions.length; index += FORO_NEWS_GROUP_SIZE) {
    const groupedOpinions = opinions.slice(index, index + FORO_NEWS_GROUP_SIZE);
    if (!groupedOpinions.length) {
      continue;
    }

    items.push(
      withForumScopeMetadata(
        {
          id: `${forumId}-opinion-${index + 1}`,
          title: groupedOpinions[0]?.context ?? "",
          opinions: groupedOpinions,
          opinionCount: groupedOpinions.length,
          relativeDateLabel: annotateRelativeDate(groupedOpinions[0]),
          forumOnly: groupedOpinions.every((opinion) => opinion.forumOnly),
        },
        forum,
        forumId
      )
    );
  }

  return items;
};

/**
 * Retrieves grouped forum news items for the Forum detail news tab.
 *
 * @param {string} forumId - Canonical forum id.
 * @returns {Array<Object>} Grouped news items.
 */
export const getForoNewsItems = (forumId) => {
  const publications = getForoPublications(forumId);
  return buildForoNewsItems(forumId, publications);
};

/**
 * Retrieves grouped forum news from the backend or mock repository.
 *
 * @param {string} forumId Canonical forum id.
 * @returns {Promise<Array<Object>>} Grouped forum news records.
 */
export const listForoNewsItems = (forumId) =>
  resolveApiOrMock({
    path: `/forums/${encodeURIComponent(forumId ?? "")}/news`,
    mockResolver: () => getForoNewsItems(forumId),
    validate: isArrayPayload,
    fallbackLabel: "forum news",
  });

/**
 * Retrieves grouped forum opinion items for the Forum detail opinion tab.
 *
 * @param {string} forumId - Canonical forum id.
 * @returns {Array<Object>} Grouped opinion items.
 */
export const getForoOpinionItems = (forumId) => {
  const opinions = getForoOpinions(forumId);
  return buildForoOpinionItems(forumId, opinions);
};

/**
 * Retrieves grouped forum opinion items from the backend or mock repository.
 *
 * @param {string} forumId Canonical forum id.
 * @returns {Promise<Array<Object>>} Grouped opinion records.
 */
export const listForoOpinionItems = (forumId) =>
  resolveApiOrMock({
    path: `/forums/${encodeURIComponent(forumId ?? "")}/opinion-items`,
    mockResolver: () => getForoOpinionItems(forumId),
    validate: isArrayPayload,
    fallbackLabel: "forum opinion items",
  });

/**
 * Publishes an official forum communication from an admin or moderator.
 *
 * Communications use the opinion-like feed shape because they are displayed in
 * the same Forum detail panel lane, but they are always `forumOnly` entities.
 *
 * @param {Object} config - Communication config.
 * @param {string} config.forumId - Forum that owns the communication.
 * @param {string} [config.actorHandle=CURRENT_PROFILE_HANDLE] - Publishing profile handle.
 * @param {string} config.context - Communication body text.
 * @returns {Object|null} Created communication, or null when permission fails.
 */
export const publishForoCommunication = ({ forumId, actorHandle = CURRENT_PROFILE_HANDLE, context } = {}) => {
  const forum = getForoById(forumId);
  const actorRole = getForumRoleForHandle(forumId, actorHandle);
  const author = getProfileByHandle(actorHandle);
  if (!forum || !author || ![FORUM_ROLE.ADMIN, FORUM_ROLE.MODERATOR].includes(actorRole)) {
    return null;
  }

  const entry = {
    id: `${forumId}-communication-${Date.now()}`,
    context: context?.trim() || `Comunicación oficial de ${forum.title}.`,
    newsedAt: nowIso(),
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

  FORO_DRAFT_COMMUNICATIONS.unshift(entry);
  return entry;
};

/**
 * Retrieves grouped official communications for a forum.
 *
 * @param {string} forumId - Canonical forum id.
 * @returns {Array<Object>} Grouped communication items.
 */
export const getForoCommunicationItems = (forumId) => {
  const forum = getForoById(forumId);
  const roleMap = getForumMemberRoleMap(forum, FORUM_ROLE.MEMBER);
  const entries = FORO_DRAFT_COMMUNICATIONS.filter((entry) => entry.forumId === forumId).map((entry) =>
    annotateOpinionWithRole(entry, roleMap)
  );
  return buildForoOpinionItems(forumId ? `${forumId}-communication` : "", entries);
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
 * @param {string} [config.contentType="noticia"] - Reported content type label.
 * @param {string} [config.reporterHandle=CURRENT_PROFILE_HANDLE] - Reporting profile handle.
 * @returns {Object} Result with `success` and optional `reportId`.
 */
export const reportForumContent = ({
  forumId,
  contentId,
  contentType = "noticia",
  reporterHandle = CURRENT_PROFILE_HANDLE,
} = {}) => {
  if (!forumId || !contentId || !reporterHandle) return { success: false };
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
    fallbackLabel: "forum report",
  });
