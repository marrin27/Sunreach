export function normalizeLegacyPath(value, fallback = "/home") {
  if (typeof value !== "string") return fallback;
  const trimmed = value.trim();
  if (!trimmed) return fallback;
  return trimmed.startsWith("/") ? trimmed : `/${trimmed}`;
}

export function sanitizeLegacySegment(value) {
  if (value === null || value === undefined) return "";
  return String(value).trim().replace(/^\/+|\/+$/g, "");
}

export function normalizeLegacyOriginViewKey(value) {
  if (typeof value !== "string") return "";
  return value.trim();
}

export function normalizeLegacyHandle(value) {
  const normalized = sanitizeLegacySegment(value);
  if (!normalized) return "";
  return normalized.startsWith("@") ? normalized : `@${normalized}`;
}

export function buildLegacyFeedPath(entityType, entityId, mediaId = "") {
  const normalizedType = sanitizeLegacySegment(entityType);
  const normalizedEntityId = sanitizeLegacySegment(entityId);
  if (!normalizedType || !normalizedEntityId) {
    return null;
  }

  const path = `/${normalizedType}/${normalizedEntityId}`;
  const normalizedMediaId = sanitizeLegacySegment(mediaId);

  if (!normalizedMediaId) {
    return path;
  }

  return `${path}?media=${encodeURIComponent(normalizedMediaId)}`;
}

export function resolveLegacyOriginViewKey(activeSection, activeProfileHandle, activeTrendId) {
  switch (activeSection) {
    case "Inicio":
      return "home";
    case "Foros":
      return "foros";
    case "Listas":
      return "lists";
    case "Historial":
      return "history";
    case "Notificaciones":
      return "notifications";
    case "Siguiendo":
      return "following";
    case "Explorar":
      return activeTrendId ? `trend-${sanitizeLegacySegment(activeTrendId)}` : "explore";
    case "Perfil": {
      const handle = normalizeLegacyHandle(activeProfileHandle);
      return handle ? `profile:${handle}` : "profile:@tu_redaccion";
    }
    default:
      return "home";
  }
}

export function buildPathFromLegacyOrigin(originViewKey, originSnapshot = {}) {
  if (!originViewKey) return null;

  if (originViewKey === "home") return "/home";
  if (originViewKey === "foros") {
    const tab = sanitizeLegacySegment(originSnapshot.activeTab) || "inicio";
    return `/foros/tab/${tab}`;
  }
  if (originViewKey === "lists") {
    const listId = sanitizeLegacySegment(originSnapshot.activeListId);
    return listId ? `/listas/${listId}` : "/listas";
  }
  if (originViewKey === "history") {
    const tab = sanitizeLegacySegment(originSnapshot.activeTab) || "posts";
    return `/historial/tab/${tab}`;
  }
  if (originViewKey === "notifications") {
    const tab = sanitizeLegacySegment(originSnapshot.activeTab) || "todos";
    return `/notificaciones/tab/${tab}`;
  }
  if (originViewKey === "following") return "/siguiendo";
  if (originViewKey === "explore" || originViewKey === "explore-search") return "/explorar";
  if (originViewKey.startsWith("trend-")) {
    const trendId = sanitizeLegacySegment(originViewKey.replace("trend-", ""));
    return trendId ? `/explorar/trend/${trendId}` : "/explorar";
  }
  if (originViewKey.startsWith("profile:")) {
    const handle = normalizeLegacyHandle(originViewKey.replace("profile:", ""));
    const tab = sanitizeLegacySegment(originSnapshot.activeTab) || "posts";
    if (!handle) return "/home";
    return `/${handle}/tab/${tab}`;
  }

  return null;
}
