import { normalizeProfileHandle } from "../profile/normalizers";
import { toNewsTimestamp } from "../shared/dateContract";
import { isArrayPayload, isObjectPayload, resolveApiOrMock } from "../shared/apiRepository";
import { listFeedDocuments, adaptFeedDocumentToUiEntity } from "../../features/feeds/repositories/feedDocumentRepository";

function normalizeForumToken(value) {
  return decodeURIComponent(String(value ?? "").trim().toLowerCase()).replace(/\+/g, "-");
}

/**
 * Retrieves every opinion from the unified feed mock collection.
 *
 * @returns {Array<Object>} Opinion UI entities adapted from feed documents.
 */
function buildMockOpinions() {
  return listFeedDocuments()
    .filter((feed) => feed.type === "opinion")
    .map(adaptFeedDocumentToUiEntity);
}

/**
 * Retrieves every canonical opinion in hydrated shape.
 *
 * @returns {Array<Object>} Hydrated opinions.
 */
export function getAllOpinions() {
  return buildMockOpinions();
}

/**
 * Retrieves canonical opinions from the backend or mock repository.
 *
 * @returns {Promise<Array<Object>>} Hydrated opinions.
 */
export function listAllOpinions() {
  return resolveApiOrMock({
    path: "/opinions",
    mockResolver: getAllOpinions,
    validate: isArrayPayload,
    fallbackLabel: "opinions",
  });
}

/**
 * Retrieves forum-scoped opinions sorted newest first.
 *
 * @param {string} forumId - Forum id to filter by.
 * @returns {Array<Object>} Hydrated opinions attached to the forum.
 */
export function getOpinionsByForumId(forumId) {
  if (!forumId) {
    return [];
  }

  return buildMockOpinions()
    .filter((opinion) => {
      if (opinion.forumId === forumId) return true;
      return normalizeForumToken(opinion.forum?.routeSlug ?? opinion.forum?.routeId) === normalizeForumToken(forumId);
    })
    .sort((a, b) => toNewsTimestamp(b) - toNewsTimestamp(a));
}

/**
 * Retrieves opinions created by a profile handle.
 *
 * @param {string} profileHandle - Profile handle candidate.
 * @returns {Array<Object>} Hydrated opinions by the profile, newest first.
 */
export function getOpinionsByProfileHandle(profileHandle) {
  if (!profileHandle) {
    return [];
  }

  const normalizedHandle = normalizeProfileHandle(profileHandle);

  return buildMockOpinions()
    .filter((opinion) => {
      const opinionHandle = normalizeProfileHandle(
        opinion.createdBy?.handle,
        opinion.createdBy?.id
      );
      return opinionHandle === normalizedHandle;
    })
    .sort((a, b) => toNewsTimestamp(b) - toNewsTimestamp(a));
}

/**
 * Finds an opinion by id.
 *
 * @param {string} opinionId - Opinion id to resolve.
 * @returns {Object|null} Hydrated opinion or null.
 */
export function getOpinionById(opinionId) {
  if (!opinionId) {
    return null;
  }

  return (
    buildMockOpinions().find(
      (opinion) =>
        String(opinion.id) === String(opinionId) ||
        String(opinion._id) === String(opinionId) ||
        String(opinion.publicId) === String(opinionId)
    ) ?? null
  );
}

/**
 * Retrieves one opinion by id from the backend or mock repository.
 *
 * @param {string|number} opinionId Opinion id.
 * @returns {Promise<Object|null>} Opinion record or null.
 */
export function fetchOpinionById(opinionId) {
  if (!opinionId) {
    return Promise.resolve(null);
  }

  return resolveApiOrMock({
    path: `/opinions/${encodeURIComponent(opinionId)}`,
    mockResolver: () => getOpinionById(opinionId),
    validate: (payload) => payload === null || isObjectPayload(payload),
    fallbackLabel: "opinion",
  });
}
