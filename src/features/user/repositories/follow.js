/**
 * Follow repository.
 *
 * Backend endpoints for follow/unfollow are not implemented yet. These
 * functions are the single integration point so callers (useFollowState) can be
 * wired up now and will start persisting once the endpoints exist, without
 * further changes to the UI layer.
 *
 * @module features/user/repositories/follow
 */

/**
 * Follows a user.
 * @param {string} userId Target user id.
 * @returns {Promise<void>}
 */
export async function followUser(userId) {
  // TODO: implement when POST /users/:id/follow is available.
  // For now this is a no-op so the UI stays functional in mock mode.
  if (!userId) return;
  return Promise.resolve();
}

/**
 * Unfollows a user.
 * @param {string} userId Target user id.
 * @returns {Promise<void>}
 */
export async function unfollowUser(userId) {
  // TODO: implement when DELETE /users/:id/follow is available.
  if (!userId) return;
  return Promise.resolve();
}

export default { followUser, unfollowUser };