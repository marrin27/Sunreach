import { getForoById } from "../../../features/forums/repositories";

export function resolveForumRouteContext({ activeForum = null, entity = null } = {}) {
  const entityForum = entity?.forumId ? getForoById(entity.forumId) : null;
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
