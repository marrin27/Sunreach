import { ROUTE_DESTINATION_TO_PATH, ROUTE_LABEL_TO_PATH, ROUTE_PATHS } from "./routePaths";

export function getPathForSection(sectionLabel) {
  return ROUTE_LABEL_TO_PATH[sectionLabel] ?? ROUTE_DESTINATION_TO_PATH[sectionLabel] ?? ROUTE_PATHS.home;
}

export function buildProfilePath(handle) {
  if (!handle) return ROUTE_PATHS.home;
  const clean = String(handle).replace(/^@+/, "");
  return ROUTE_PATHS.profile(`@${clean}`);
}

export function buildProfileTabPath(handle, tabId) {
  if (!handle) return ROUTE_PATHS.home;
  const clean = String(handle).replace(/^@+/, "");
  return tabId ? ROUTE_PATHS.profileTab(`@${clean}`, tabId) : ROUTE_PATHS.profile(`@${clean}`);
}

export function buildPostPath(postId) {
  return ROUTE_PATHS.postDetail(postId);
}

export function buildOpinionPath(opinionId) {
  return ROUTE_PATHS.opinionDetail(opinionId);
}

export function buildNewsPath(newsId) {
  return ROUTE_PATHS.newsDetail(newsId);
}

function safeDecodeURIComponent(value = "") {
  if (value == null) return "";
  if (typeof value === "object") return "";

  try {
    return decodeURIComponent(String(value));
  } catch {
    return String(value);
  }
}

function encodeSearchRouteSegment(value = "") {
  const decoded = safeDecodeURIComponent(value).trim();
  if (!decoded) return "";

  return decoded
    .replace(/~/g, "~~")
    .replace(/-/g, "~d")
    .replace(/\//g, "~s")
    .replace(/\s+/g, "-");
}

export function decodeSearchRouteSegment(value = "") {
  const raw = String(value ?? "");
  if (!raw) return "";

  let cursor = 0;
  let decoded = "";

  while (cursor < raw.length) {
    const char = raw[cursor];
    const nextChar = raw[cursor + 1] ?? "";

    if (char === "~" && nextChar === "~") {
      decoded += "~";
      cursor += 2;
      continue;
    }

    if (char === "~" && nextChar === "d") {
      decoded += "-";
      cursor += 2;
      continue;
    }

    if (char === "~" && nextChar === "s") {
      decoded += "/";
      cursor += 2;
      continue;
    }

    decoded += char === "-" ? " " : char;
    cursor += 1;
  }

  return safeDecodeURIComponent(decoded).trim();
}

function normalizeMediaType(value) {
  return String(value).toLowerCase() === "video" ? "video" : "photo";
}

function decodeRouteLikeValue(value) {
  const raw = String(value ?? "").trim();
  if (!raw) return "";

  try {
    return decodeURIComponent(raw);
  } catch {
    return raw;
  }
}

function collapseToRouteSegment(value) {
  const decodedValue = decodeRouteLikeValue(value)
    .replace(/\s+/g, "-")
    .replace(/\//g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");

  return decodedValue || null;
}

function normalizeScopedSegment(value) {
  if (!value) return null;
  return collapseToRouteSegment(value);
}

function normalizeHandleSegment(value) {
  if (!value) return null;
  const raw = decodeRouteLikeValue(value).replace(/^@+/, "").trim();
  if (!raw) return null;
  const normalized = collapseToRouteSegment(raw);
  if (!normalized) return null;
  return `@${normalized}`;
}

function resolveScopeSegment(base = {}) {
  const normalizedHandle = normalizeHandleSegment(base?.handle);
  const normalizedForum = base?.forum ? normalizeScopedSegment(base.forum) : null;

  if (base?.scopeType === "forum") {
    return normalizedForum ?? normalizedHandle;
  }

  return normalizedHandle ?? normalizedForum;
}

function buildScopedEntityPath(base = {}, entityType, entityId) {
  const scope = resolveScopeSegment(base);
  if (!scope || !entityId) return null;

  if (entityType === "news") {
    return ROUTE_PATHS.scopedNewsDetail(scope, normalizeScopedSegment(entityId));
  }

  if (entityType === "opinion") {
    return ROUTE_PATHS.scopedOpinionDetail(scope, normalizeScopedSegment(entityId));
  }

  return null;
}

function buildScopedMediaPath(base = {}, entityType, entityId, mediaId, mediaType = "photo") {
  const scope = resolveScopeSegment(base);
  if (!scope || !entityId || !mediaId) return null;

  const normalizedMediaType = normalizeMediaType(mediaType);

  if (entityType === "news") {
    return ROUTE_PATHS.scopedNewsMedia(
      scope,
      normalizeScopedSegment(entityId),
      normalizedMediaType,
      normalizeScopedSegment(mediaId)
    );
  }

  if (entityType === "opinion") {
    return ROUTE_PATHS.scopedOpinionMedia(
      scope,
      normalizeScopedSegment(entityId),
      normalizedMediaType,
      normalizeScopedSegment(mediaId)
    );
  }

  return null;
}

export function buildFeedMediaViewerPath(basePath, mediaId, mediaType = "photo") {
  const path = basePath || ROUTE_PATHS.home;
  if (!mediaId) return path;

  const normalizedMediaType = normalizeMediaType(mediaType);
  const scopedMatch = String(path).match(/^\/([^/]+)\/(news|opinion)\/([^/?#]+)/);
  if (scopedMatch) {
    const [, scope, type, entityId] = scopedMatch;
    const decodedScope = decodeURIComponent(scope);
    const scopeContext = decodedScope.startsWith("@")
      ? { handle: decodedScope, scopeType: "handle" }
      : { forum: decodedScope, scopeType: "forum" };
    const scoped = buildScopedMediaPath(scopeContext, type, entityId, mediaId, normalizedMediaType);
    if (scoped) return scoped;
  }

  const detailMatch = String(path).match(/^\/(news|opinion)\/([^/?#]+)/);
  if (detailMatch) {
    const [, type, entityId] = detailMatch;
    if (type === "news") {
      return ROUTE_PATHS.newsMedia(
        normalizeScopedSegment(entityId),
        normalizedMediaType,
        normalizeScopedSegment(mediaId)
      );
    }
    return ROUTE_PATHS.opinionMedia(
      normalizeScopedSegment(entityId),
      normalizedMediaType,
      normalizeScopedSegment(mediaId)
    );
  }

  return `${path.replace(/\/$/, "")}/${normalizedMediaType}/${normalizeScopedSegment(mediaId)}`;
}

export function parseDetailRoute(pathname = "") {
  const [path, query = ""] = String(pathname).split("?");
  const mediaId = new URLSearchParams(query).get("media");

  const scopedMediaMatch = path.match(/^\/([^/]+)\/(news|opinion)\/([^/?#]+)\/(video|photo)\/([^/?#]+)$/);
  if (scopedMediaMatch) {
    const [, scope, type, id, mediaType, scopedMediaId] = scopedMediaMatch;
    const params = type === "opinion"
      ? { opinionId: id, mediaId: scopedMediaId, mediaType, scope }
      : { newsId: id, mediaId: scopedMediaId, mediaType, scope };
    return { type, params };
  }

  const scopedDetailMatch = path.match(/^\/([^/]+)\/(news|opinion)\/([^/?#]+)$/);
  if (scopedDetailMatch) {
    const [, scope, type, id] = scopedDetailMatch;
    const params = type === "opinion"
      ? { opinionId: id, mediaId, scope }
      : { newsId: id, mediaId, scope };
    return { type, params };
  }

  const mediaMatch = path.match(/^\/(opinion|news)\/([^/?#]+)\/(video|photo)\/([^/?#]+)$/);
  if (mediaMatch) {
    const [, type, id, mediaType, pathMediaId] = mediaMatch;
    const params = type === "opinion"
      ? { opinionId: id, mediaId: pathMediaId, mediaType }
      : { newsId: id, mediaId: pathMediaId, mediaType };
    return { type, params };
  }

  const match = path.match(/^\/(post|opinion|news)\/([^/?#]+)/);
  if (!match) return null;
  const type = match[1];
  const id = match[2];
  const params =
    type === "post"
      ? { postId: id, mediaId }
      : type === "opinion"
        ? { opinionId: id, mediaId }
        : { newsId: id, mediaId };
  return { type, params };
}

export function buildNotificacionesTabPath(tabId) {
  return tabId ? ROUTE_PATHS.notificationsTab(tabId) : ROUTE_PATHS.notifications;
}

export function buildHistorialTabPath(tabId) {
  return tabId ? ROUTE_PATHS.historyTab(tabId) : ROUTE_PATHS.history;
}

export function buildSearchResultsPath(searchId, options = {}) {
  const normalizedSearchSegment = encodeSearchRouteSegment(searchId);
  const basePath = normalizedSearchSegment ? ROUTE_PATHS.search(normalizedSearchSegment) : ROUTE_PATHS.search("");

  const params = new URLSearchParams();
  const normalizedQuery = String(searchId ?? "").trim();
  if (normalizedQuery) {
    params.set("q", normalizedQuery);
  }

  const queryParams = options?.queryParams;
  if (queryParams && typeof queryParams === "object") {
    Object.entries(queryParams).forEach(([key, value]) => {
      if (value == null || value === "") return;
      params.set(String(key), String(value));
    });
  }

  const queryString = params.toString();
  return queryString ? `${basePath}?${queryString}` : basePath;
}

export function buildExploreTabPath(tabId) {
  return tabId ? ROUTE_PATHS.exploreTab(tabId) : ROUTE_PATHS.explore;
}

export function buildForosTabPath(tabId) {
  return tabId ? ROUTE_PATHS.forumsTab(tabId) : ROUTE_PATHS.forums;
}

export function buildForumPath(forumId, tabId = null) {
  if (!forumId) return ROUTE_PATHS.forums;
  return tabId ? ROUTE_PATHS.forumDetailTab(forumId, tabId) : ROUTE_PATHS.forumDetail(forumId);
}

export function buildListPath(listId) {
  return listId ? ROUTE_PATHS.listDetail(listId) : ROUTE_PATHS.lists;
}

export function buildScopedFeedEntityPath(type, id, routeContext = null) {
  if (!type || !id) return null;

  if (type === "post") return buildPostPath(id);

  const scoped = buildScopedEntityPath(routeContext, type, id);
  if (scoped) return scoped;

  if (type === "opinion") return buildOpinionPath(id);
  if (type === "news") return buildNewsPath(id);
  return null;
}

export function buildFeedEntityPath(type, id, routeContext = null) {
  return buildScopedFeedEntityPath(type, id, routeContext);
}
