/**
 * Maximum number of rules stored and displayed for a forum.
 *
 * @type {number}
 */
export const MAX_FORUM_RULES = 10;

/**
 * Maximum number of forums a user can create or join.
 *
 * @type {number}
 */
export const FORUM_MEMBER_LIMIT = 20;

/**
 * Forum membership role identifiers.
 *
 * @type {Object<string, string>}
 */
export const FORUM_ROLE = {
  ADMIN: "admin",
  MODERATOR: "moderator",
  MEMBER: "member",
};
