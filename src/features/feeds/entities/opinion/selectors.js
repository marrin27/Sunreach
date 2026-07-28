import { normalizeUserHandle } from "../../../user/repositories/normalizers";
import { toNewsTimestamp } from "../../../../contracts/dateContract";
import { listFeedDocuments, adaptFeedDocumentToUiEntity } from "../../repositories/feedDocumentRepository";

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
 * Retrieves opinions created by a user handle.
 *
 * @param {string} userHandle - User handle candidate.
 * @returns {Array<Object>} Hydrated opinions by the user, newest first.
 */
export function getOpinionsByUserHandle(userHandle) {
  if (!userHandle) {
    return [];
  }

  const normalizedHandle = normalizeUserHandle(userHandle);

  return buildMockOpinions()
    .filter((opinion) => {
      const opinionHandle = normalizeUserHandle(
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
