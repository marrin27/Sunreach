import { OPINIONS_DATASET } from "../../mockData/feed/opinions";
import { normalizeProfileHandle } from "../profile/normalizers";
import { hydrateOpinion } from "./hydration";
import { toNewsTimestamp } from "../shared/dateContract";
import { isArrayPayload, isObjectPayload, resolveApiOrMock } from "../shared/apiRepository";

/**
 * Hydrated opinion index keyed by opinion id.
 * @type {Map<string, Object>}
 */
const OPINIONS_INDEX = new Map(
  OPINIONS_DATASET.map((opinion) => [opinion.id, hydrateOpinion(opinion)])
);

/**
 * Retrieves every canonical opinion in hydrated shape.
 *
 * @returns {Array<Object>} Hydrated opinions.
 */
export function getAllOpinions() {
  return Array.from(OPINIONS_INDEX.values());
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

  return Array.from(OPINIONS_INDEX.values())
    .filter((opinion) => opinion.forumId === forumId)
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

  return Array.from(OPINIONS_INDEX.values())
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

  return OPINIONS_INDEX.get(opinionId) ?? null;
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
