const FEED_ENTITY_TYPES = {
  POST: "post",
  OPINION: "opinion",
  NEWS: "news",
};

const SECTION_BY_ORIGIN_VIEW_KEY = {
  home: "Inicio",
  foros: "Foros",
  lists: "Listas",
  history: "Historial",
  notifications: "Notificaciones",
  following: "Siguiendo",
  explore: "Explorar",
  "explore-search": "Explorar",
};

function sanitizeSegment(value) {
  if (value === null || value === undefined) return "";
  return String(value).trim().replace(/^\/+|\/+$/g, "");
}

function normalizePath(value, fallback = "/home") {
  if (typeof value !== "string") return fallback;
  const trimmed = value.trim();
  if (!trimmed) return fallback;
  return trimmed.startsWith("/") ? trimmed : `/${trimmed}`;
}

function asObject(value) {
  return value && typeof value === "object" && !Array.isArray(value) ? value : {};
}

function normalizeFeedEntityType(type) {
  const normalizedType = sanitizeSegment(type).toLowerCase();
  if (normalizedType === FEED_ENTITY_TYPES.POST) return FEED_ENTITY_TYPES.POST;
  if (normalizedType === FEED_ENTITY_TYPES.OPINION) return FEED_ENTITY_TYPES.OPINION;
  if (normalizedType === FEED_ENTITY_TYPES.NEWS) return FEED_ENTITY_TYPES.NEWS;
  return "";
}

export function isFeedDetailPath(path) {
  if (typeof path !== "string") return false;
  return path.startsWith("/post/") || path.startsWith("/opinion/") || path.startsWith("/news/");
}

export function resolveFeedOwnerSection(originViewKey, fallbackSection = "Inicio") {
  const normalizedOriginViewKey = sanitizeSegment(originViewKey);
  if (!normalizedOriginViewKey) return fallbackSection;
  if (normalizedOriginViewKey.startsWith("trend-")) return "Explorar";
  if (normalizedOriginViewKey.startsWith("profile:")) return "Perfil";
  return SECTION_BY_ORIGIN_VIEW_KEY[normalizedOriginViewKey] ?? fallbackSection;
}

export function resolveFeedEntitySelection(routeInfo = {}, options = {}) {
  const normalizedRouteInfo = asObject(routeInfo);
  const detailOrigin = asObject(options.detailOrigin ?? normalizedRouteInfo.detailOrigin);
  const params = asObject(normalizedRouteInfo.params);
  const fallbackSection = options.fallbackSection ?? "Inicio";

  const typeFromParams =
    (params.postId && FEED_ENTITY_TYPES.POST) ||
    (params.opinionId && FEED_ENTITY_TYPES.OPINION) ||
    (params.newsId && FEED_ENTITY_TYPES.NEWS) ||
    "";
  const type = normalizeFeedEntityType(detailOrigin.entityType ?? typeFromParams);

  if (!type) {
    return null;
  }

  const id = sanitizeSegment(
    detailOrigin[`${type}Id`] ??
      (type === FEED_ENTITY_TYPES.POST ? params.postId : null) ??
      (type === FEED_ENTITY_TYPES.OPINION ? params.opinionId : null) ??
      (type === FEED_ENTITY_TYPES.NEWS ? params.newsId : null)
  );

  if (!id) {
    return null;
  }

  const ownerViewKey = sanitizeSegment(
    options.ownerViewKey ?? detailOrigin.ownerViewKey ?? detailOrigin.originViewKey
  );

  const ownerSection = resolveFeedOwnerSection(ownerViewKey, fallbackSection);

  return {
    type,
    id,
    mediaId: sanitizeSegment(params.mediaId ?? detailOrigin.mediaId),
    origin: {
      ownerSection,
      ownerViewKey,
      originPath: normalizePath(detailOrigin.originPath ?? "/home"),
      snapshot: asObject(detailOrigin.originSnapshot),
      detailOrigin,
    },
  };
}

export function normalizeDetailOrigin(detailOrigin, options = {}) {
  const base = asObject(detailOrigin);
  const ownerViewKey = sanitizeSegment(
    options.ownerViewKey ?? options.originViewKey ?? base.ownerViewKey ?? base.originViewKey
  );

  if (!ownerViewKey) {
    return null;
  }

  const entityType = normalizeFeedEntityType(options.entityType ?? base.entityType);
  const postId = sanitizeSegment(options.postId ?? base.postId);
  const opinionId = sanitizeSegment(options.opinionId ?? base.opinionId);
  const newsId = sanitizeSegment(options.newsId ?? base.newsId);

  const originPathCandidate = options.originPath ?? base.originPath;
  const normalizedOriginPath =
    typeof originPathCandidate === "string" && originPathCandidate.trim()
      ? normalizePath(originPathCandidate, "/home")
      : "";

  return {
    originViewKey: ownerViewKey,
    ownerViewKey,
    ownerSection: resolveFeedOwnerSection(ownerViewKey, options.fallbackSection ?? "Inicio"),
    originSnapshot: asObject(options.originSnapshot ?? base.originSnapshot),
    ...(normalizedOriginPath ? { originPath: normalizedOriginPath } : {}),
    ...(entityType ? { entityType } : {}),
    ...(postId ? { postId } : {}),
    ...(opinionId ? { opinionId } : {}),
    ...(newsId ? { newsId } : {}),
    ...(sanitizeSegment(options.mediaId ?? base.mediaId)
      ? { mediaId: sanitizeSegment(options.mediaId ?? base.mediaId) }
      : {}),
  };
}

function buildPathFromOrigin(originViewKey, originSnapshot = {}) {
  if (!originViewKey) return null;

  if (originViewKey === "home") return "/home";
  if (originViewKey === "foros") {
    const tab = sanitizeSegment(originSnapshot.activeTab) || "inicio";
    return `/foros/tab/${tab}`;
  }
  if (originViewKey === "lists") {
    const listId = sanitizeSegment(originSnapshot.activeListId);
    return listId ? `/listas/${listId}` : "/listas";
  }
  if (originViewKey === "history") {
    const tab = sanitizeSegment(originSnapshot.activeTab) || "posts";
    return `/historial/tab/${tab}`;
  }
  if (originViewKey === "notifications") {
    const tab = sanitizeSegment(originSnapshot.activeTab) || "todos";
    return `/notificaciones/tab/${tab}`;
  }
  if (originViewKey === "following") return "/siguiendo";
  if (originViewKey === "explore" || originViewKey === "explore-search") return "/explorar";
  if (originViewKey.startsWith("trend-")) {
    const trendId = sanitizeSegment(originViewKey.replace("trend-", ""));
    return trendId ? `/explorar/trend/${trendId}` : "/explorar";
  }
  if (originViewKey.startsWith("profile:")) {
    const handle = sanitizeSegment(originViewKey.replace("profile:", ""));
    const tab = sanitizeSegment(originSnapshot.activeTab) || "posts";
    return handle ? `/@${handle.replace(/^@+/, "")}/tab/${tab}` : "/home";
  }

  return null;
}

export function resolveFeedClosePolicy({ detailOrigin = null, fallbackPath = "/home" } = {}) {
  const normalizedOrigin = normalizeDetailOrigin(detailOrigin);
  if (!normalizedOrigin) {
    return {
      canRestoreOrigin: false,
      targetPath: normalizePath(fallbackPath, "/home"),
    };
  }

  if (typeof normalizedOrigin.originPath === "string" && normalizedOrigin.originPath.trim()) {
    return {
      canRestoreOrigin: true,
      targetPath: normalizePath(normalizedOrigin.originPath, "/home"),
    };
  }

  return {
    canRestoreOrigin: true,
    targetPath:
      buildPathFromOrigin(normalizedOrigin.originViewKey, normalizedOrigin.originSnapshot) ??
      normalizePath(fallbackPath, "/home"),
  };
}

export function createFeedDetailRouter() {
  return {
    isFeedDetailPath,
    resolveFeedEntitySelection,
    resolveFeedOwnerSection,
    normalizeDetailOrigin,
    resolveFeedClosePolicy,
  };
}

export default createFeedDetailRouter;
