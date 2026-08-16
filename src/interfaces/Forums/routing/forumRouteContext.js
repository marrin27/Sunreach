import { getForumById } from "../../../features/forums/repositories";

/**
 * Resolves the forum scope used by feed routes opened from forum views.
 *
 * The active forum wins because it represents the current page context. When a
 * caller only passes a feed entity, the entity forum id is looked up through the
 * repository so routes still use the canonical route id instead of duplicating
 * forum slug logic in consumers.
 *
 * @param {object} [options]
 * @param {object|null} [options.activeForum=null] Forum currently displayed by the view.
 * @param {object|null} [options.entity=null] Feed entity that may contain `forumId`.
 * @returns {{forum: string, scopeType: "forum"}|null} Route context or null when no forum can be resolved.
 */
export function resolveForumRouteContext({ activeForum = null, entity = null } = {}) {
  const entityForum = entity?.forumId ? getForumById(entity.forumId) : null;
  const targetForum = activeForum ?? entityForum ?? null;
  const forumScope = targetForum?.routeId ?? targetForum?.id ?? null;

  if (!forumScope) {
    return null;
  }

  return {
    forum: forumScope,
    scopeType: "forum",
  };
}
