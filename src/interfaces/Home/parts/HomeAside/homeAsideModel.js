/**
 * Maps home recommendations into aside panel items.
 *
 * @param {Object} user - Current user entity.
 * @returns {Array<Object>} Related user projections.
 */
export function mapRelatedUsers(user) {
  if (!Array.isArray(user?.recommendedUsers)) {
    return [];
  }

  return user.recommendedUsers.filter(Boolean);
}
