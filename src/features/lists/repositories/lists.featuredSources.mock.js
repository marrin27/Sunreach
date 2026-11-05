import { getAllUsers } from "@/features/user/repositories";

/**
 * Number of registered users to feature in list-related asides.
 *
 * @type {number}
 */
const FEATURED_SOURCE_COUNT = 3;

/**
 * Selects random registered users for the temporary featured-sources mock.
 *
 * @param {Array<Object>} users Registered users.
 * @param {number} count Maximum number of users to select.
 * @returns {Array<Object>} A randomly selected subset without duplicates.
 */
function selectRandomUsers(users, count) {
  const shuffled = [...users];

  for (let index = shuffled.length - 1; index > 0; index -= 1) {
    const randomIndex = Math.floor(Math.random() * (index + 1));
    [shuffled[index], shuffled[randomIndex]] = [shuffled[randomIndex], shuffled[index]];
  }

  return shuffled.slice(0, count);
}

/**
 * Temporary mock: three random, registered users. The Lists interface shows
 * its existing MOCK DATA indicator while this local dataset is in use.
 *
 * @type {Array<Object>}
 */
export const LISTS_FEATURED_SOURCES_DATASET = selectRandomUsers(
  getAllUsers(),
  FEATURED_SOURCE_COUNT
).map((user) => ({
  id: user.id,
  handle: user.handle,
  displayName: user.displayName,
  initials: user.initials,
  avatarUrl: user.avatarUrl,
  bio: user.bio,
}));
