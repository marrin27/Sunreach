/**
 * Public barrel for the `forums` feature domain.
 *
 * Purpose:
 * - Encapsulates the Forums domain logic: forum resolution, rules,
 *   memberships, and domain-specific content.
 * - Serves as the public facade consumed by Home, the router, and route
 *   adapters when resolving entities related to forums.
 *
 * Public exports (via `repositories/index.js`):
 * - getAllForums()
 * - getForumById(id)
 * - getForumByRouteOrId(routeId)
 * - getForumRules(forumId)
 * - createForum(), toggleForumMembership(), etc.
 *
 * Import rule:
 * - Always import from `@/features/forums` (this barrel).
 * - Do not import from internal sub-modules such as
 *   `@/features/forums/repositories/selectors`.
 */

export * from "./repositories/index.js";
export * from "./model/index.js";
export { default as useJoinedForums } from "./hooks/useJoinedForums.js";
