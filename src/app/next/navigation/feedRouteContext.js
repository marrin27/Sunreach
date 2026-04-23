function resolveEntityForum(entity = {}) {
  return (
    entity?.forum?.routeId ??
    entity?.forumId ??
    entity?.forum?.id ??
    entity?.forumName ??
    entity?.forumTitle ??
    entity?.forum?.title ??
    null
  );
}

function resolveEntityHandle(entity = {}) {
  return entity?.handle ?? entity?.createdBy?.handle ?? null;
}

export function deriveFeedRouteContext(entityType, entity = null, routeContext = null) {
  if (routeContext) return routeContext;

  if (entityType !== "news" && entityType !== "opinion") {
    return null;
  }

  const forum = resolveEntityForum(entity ?? {});
  const handle = resolveEntityHandle(entity ?? {});
  const isForumScoped = Boolean(entity?.forumOnly);

  if (isForumScoped && forum) {
    return {
      forum,
      handle,
      scopeType: "forum",
    };
  }

  if (handle) {
    return {
      handle,
      forum,
      scopeType: "handle",
    };
  }

  if (forum) {
    return {
      forum,
      handle,
      scopeType: "forum",
    };
  }

  return null;
}

export function resolveFeedRouteContext({
  entityType,
  entity = null,
  routeContext = null,
} = {}) {
  if (routeContext) {
    return routeContext;
  }

  return deriveFeedRouteContext(entityType, entity, null);
}
