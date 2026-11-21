/**
 * Forum write operations.
 *
 * The backend has no forum write endpoints yet (create, edit, join/leave, roles,
 * moderation, reports). Every operation in this module is the seam where those
 * endpoints will be wired; until then each one fails explicitly instead of
 * presenting in-memory changes as saved. UI code must gate calls with
 * `canWriteForums()`.
 */

/**
 * Error thrown by forum write operations that have no backend endpoint.
 */
export class ForumWritesUnavailableError extends Error {
  /**
   * @param {string} operation - Name of the unavailable operation.
   */
  constructor(operation) {
    super(`Forum write "${operation}" is not available: the backend has no endpoint for it.`);
    this.name = "ForumWritesUnavailableError";
    this.operation = operation;
  }
}

/**
 * Builds a write operation that rejects with `ForumWritesUnavailableError`.
 *
 * @param {string} operation - Operation name used in the error.
 * @returns {Function} Function that always throws.
 */
function unavailable(operation) {
  return () => {
    throw new ForumWritesUnavailableError(operation);
  };
}

export const createForum = unavailable("createForum");
export const updateForum = unavailable("updateForum");
export const toggleForumMembership = unavailable("toggleForumMembership");
export const setForumMemberRole = unavailable("setForumMemberRole");
export const transferForumAdmin = unavailable("transferForumAdmin");
export const moderateForumMember = unavailable("moderateForumMember");
export const reportForumContent = unavailable("reportForumContent");
