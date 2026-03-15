import {
  createFeedSelection,
  fromLegacySelectionFields,
  normalizeFeedSelection,
  toLegacySelectionFields,
} from "./feedSelection";

const FEED_DEBUG_PREFIX = "[feed-debug][contract]";

function logFeedDebug(step, payload) {
  if (process.env.NODE_ENV === "production") return;
  console.log(`${FEED_DEBUG_PREFIX} ${step}`, payload);
}

function normalizePath(value, fallback = "/home") {
  if (typeof value !== "string") return fallback;
  const trimmed = value.trim();
  if (!trimmed) return fallback;
  return trimmed.startsWith("/") ? trimmed : `/${trimmed}`;
}

function isNonEmptyString(value) {
  return typeof value === "string" && value.trim().length > 0;
}

function asObject(value) {
  return value && typeof value === "object" && !Array.isArray(value) ? value : {};
}

function sanitizeSegment(value) {
  if (value === null || value === undefined) return "";
  return String(value).trim().replace(/^\/+|\/+$/g, "");
}

function normalizeOriginViewKey(value) {
  if (typeof value !== "string") return "";
  return value.trim();
}

function normalizeHandle(value) {
  const normalized = sanitizeSegment(value);
  if (!normalized) return "";
  return normalized.startsWith("@") ? normalized : `@${normalized}`;
}

function resolveFeedEntityId(entityType, entity) {
  const normalizedEntity = asObject(entity);
  const idCandidate =
    normalizedEntity.id ??
    normalizedEntity.postId ??
    normalizedEntity.opinionId ??
    normalizedEntity.newsId;  return sanitizeSegment(idCandidate);
}

function buildFeedPath(entityType, entityId, mediaId = "") {
  const normalizedType = sanitizeSegment(entityType);
  const normalizedEntityId = sanitizeSegment(entityId);
  if (!normalizedType || !normalizedEntityId) {
    return null;
  }

  const path = `/${normalizedType}/${normalizedEntityId}`;
  const normalizedMediaId = sanitizeSegment(mediaId);

  if (!normalizedMediaId) {
    return path;
  }

  return `${path}?media=${encodeURIComponent(normalizedMediaId)}`;
}

function resolveOriginViewKey(activeSection, activeProfileHandle, activeTrendId) {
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
      return activeTrendId ? `trend-${sanitizeSegment(activeTrendId)}` : "explore";
    case "Perfil": {
      const handle = normalizeHandle(activeProfileHandle);
      return handle ? `profile:${handle}` : "profile:@tu_redaccion";
    }
    default:
      return "home";
  }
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
    const handle = normalizeHandle(originViewKey.replace("profile:", ""));
    const tab = sanitizeSegment(originSnapshot.activeTab) || "posts";
    if (!handle) return "/home";
    return `/${handle}/tab/${tab}`;
  }

  return null;
}

export function normalizeDetailOrigin(detailOrigin, options = {}) {
  const base = asObject(detailOrigin);
  const feedSelection = normalizeFeedSelection(
    options.feedSelection ??
      base.feedSelection ??
      fromLegacySelectionFields({
        selectedPostId: options.postId ?? base.postId,
        selectedOpinionId: options.opinionId ?? base.opinionId,
        selectedNewsId: options.newsId ?? base.newsId,
      }),
    {
      type: options.entityType ?? base.entityType,
      id:
        options.entityId ??
        base.entityId ??
        options.postId ??
        base.postId ??
        options.opinionId ??
        base.opinionId ??
        options.newsId ??
        base.newsId,
      ownerViewKey:
        options.originViewKey ??
        base.originViewKey ??
        base.feedSelection?.ownerViewKey ??
        base.feedSelection?.origin,
      originPath: options.originPath ?? base.originPath,
      snapshot: options.originSnapshot ?? base.originSnapshot,
      mediaId: options.mediaId ?? base.mediaId,
    }
  );
  const normalizedOriginViewKey = normalizeOriginViewKey(
    options.originViewKey ??
      base.originViewKey ??
      feedSelection?.ownerViewKey ??
      feedSelection?.origin
  );

  if (!normalizedOriginViewKey && !feedSelection) {
    return null;
  }

  const entityType = sanitizeSegment(options.entityType ?? base.entityType);
  const postId = sanitizeSegment(options.postId ?? base.postId);
  const opinionId = sanitizeSegment(options.opinionId ?? base.opinionId);
  const newsId = sanitizeSegment(options.newsId ?? base.newsId);
  const rawOriginPath = options.originPath ?? base.originPath;
  const originPath = rawOriginPath ? normalizePath(rawOriginPath, "/home") : "";
  const mediaId = sanitizeSegment(options.mediaId ?? base.mediaId);
  const normalizedFeedSelection = feedSelection
    ? normalizeFeedSelection(feedSelection, {
        ownerViewKey: normalizedOriginViewKey,
        originPath: originPath || "/home",
        snapshot: options.originSnapshot ?? base.originSnapshot,
        mediaId,
      })
    : null;

  const legacySelection = toLegacySelectionFields(normalizedFeedSelection);

  return {
    ...(normalizedOriginViewKey ? { originViewKey: normalizedOriginViewKey } : {}),
    originSnapshot: asObject(options.originSnapshot ?? base.originSnapshot),
    ...(normalizedFeedSelection ? { feedSelection: normalizedFeedSelection } : {}),
    ...(normalizedFeedSelection?.type ? { entityType: normalizedFeedSelection.type } : {}),
    ...(normalizedFeedSelection?.id ? { entityId: normalizedFeedSelection.id } : {}),
    ...(originPath ? { originPath } : {}),
    ...(legacySelection.selectedPostId ? { postId: legacySelection.selectedPostId } : {}),
    ...(legacySelection.selectedOpinionId ? { opinionId: legacySelection.selectedOpinionId } : {}),
    ...(legacySelection.selectedNewsId ? { newsId: legacySelection.selectedNewsId } : {}),
    ...(entityType && !normalizedFeedSelection ? { entityType } : {}),
    ...(postId && !normalizedFeedSelection ? { postId } : {}),
    ...(opinionId && !normalizedFeedSelection ? { opinionId } : {}),
    ...(newsId && !normalizedFeedSelection ? { newsId } : {}),
    ...(mediaId ? { mediaId } : {}),
  };
}

export function resolveFeedReturnPath(detailOrigin, fallbackPath = "/home") {
  const normalizedOrigin = normalizeDetailOrigin(detailOrigin);
  if (!normalizedOrigin) {
    return normalizePath(fallbackPath, "/home");
  }

  if (isNonEmptyString(normalizedOrigin.originPath)) {
    return normalizePath(normalizedOrigin.originPath, "/home");
  }

  const ownerViewKey =
    normalizeOriginViewKey(normalizedOrigin.feedSelection?.ownerViewKey) ||
    normalizeOriginViewKey(normalizedOrigin.originViewKey);
  const feedSelectionSnapshot = asObject(normalizedOrigin.feedSelection?.snapshot);
  const ownerSnapshot =
    Object.keys(feedSelectionSnapshot).length > 0
      ? feedSelectionSnapshot
      : asObject(normalizedOrigin.originSnapshot);
  const reconstructedPath = buildPathFromOrigin(ownerViewKey, ownerSnapshot);
  if (reconstructedPath) {
    return reconstructedPath;
  }

  const ownerFallbackPath = buildPathFromOrigin(ownerViewKey, {});

  return normalizePath(fallbackPath, ownerFallbackPath || "/home");
}

function createDisabledFeedNavigationResult() {
  const closeFeedSelection = ({ fallbackPath = "/home" } = {}) => fallbackPath;

  return {
    openFeedDetail: () => null,
    openFeedMedia: () => null,
    closeFeedSelection,
    closeFeedDetail: closeFeedSelection,
    closeFeedMedia: closeFeedSelection,
  };
}

export function createFeedNavigationContract({
  activeSection,
  activeProfileHandle,
  activeTrendId,
  getViewState,
  rememberViewState,
  navigateToPath,
} = {}) {
  if (typeof navigateToPath !== "function") {
    return createDisabledFeedNavigationResult();
  }

  const openFeedDetail = ({ entityType, entity, options = {} } = {}) => {
    const normalizedEntityType = sanitizeSegment(entityType);
    const entityId = resolveFeedEntityId(normalizedEntityType, entity || options.entity);

    logFeedDebug("openFeedDetail:input", {
      entityType,
      normalizedEntityType,
      entityId,
      hasEntity: Boolean(entity || options.entity),
      options,
    });

    if (!normalizedEntityType || !entityId) {
      logFeedDebug("openFeedDetail:aborted-invalid-entity", {
        entityType,
        normalizedEntityType,
        entityId,
      });
      return null;
    }

    const originViewKey = resolveOriginViewKey(activeSection, activeProfileHandle, activeTrendId);
    const originSnapshot =
      typeof getViewState === "function" ? asObject(getViewState(originViewKey, {})) : {};
    const mediaId = sanitizeSegment(options.mediaId);
    const originPath = normalizePath(
      options.originPath ??
        options.currentPath ??
        options.fromPath ??
        buildPathFromOrigin(originViewKey, originSnapshot) ??
        "/home",
      "/home"
    );
    const feedSelection = createFeedSelection({
      type: normalizedEntityType,
      id: entityId,
      origin: originViewKey,
      ownerSection: activeSection,
      ownerViewKey: originViewKey,
      originPath,
      snapshot: originSnapshot,
      mediaId,
    });
    const detailOrigin = normalizeDetailOrigin(null, {
      originViewKey,
      originPath,
      originSnapshot,
      feedSelection,
      mediaId,
    });

    logFeedDebug("openFeedDetail:resolved", {
      targetType: normalizedEntityType,
      entityId,
      originViewKey,
      originPath,
      mediaId,
      feedSelection,
      detailOrigin,
    });

    if (typeof rememberViewState === "function") {
      const legacySelection = toLegacySelectionFields(feedSelection);
      rememberViewState(originViewKey, {
        ...originSnapshot,
        selectedFeedEntity: feedSelection,
        feedSelection,
        // @deprecated Compat temporal para vistas legacy que aún leen selectedPostId/selectedOpinionId/selectedNewsId.
        ...legacySelection,
      });
    }

    const targetPath = buildFeedPath(normalizedEntityType, entityId, mediaId);
    if (!targetPath) {
      logFeedDebug("openFeedDetail:missing-target-path", {
        targetType: normalizedEntityType,
        entityId,
        mediaId,
      });
      return detailOrigin;
    }

    const feedEntity = asObject(entity || options.entity);

    logFeedDebug("openFeedDetail:navigate", {
      targetPath,
      state: {
        detailOrigin,
        feedEntity,
      },
    });

    navigateToPath(targetPath, {
      state: {
        detailOrigin,
        feedEntity,
      },
    });

    return detailOrigin;
  };

  const closeFeedSelection = ({ detailOrigin = null, fallbackPath = "/home" } = {}) => {
    const normalizedOrigin = normalizeDetailOrigin(detailOrigin);
    logFeedDebug("closeFeedSelection:input", {
      detailOrigin,
      normalizedOrigin,
      fallbackPath,
    });

    if (!normalizedOrigin) {
      const safeFallbackPath = normalizePath(fallbackPath, "/home");
      logFeedDebug("closeFeedSelection:navigate-fallback", {
        safeFallbackPath,
      });
      navigateToPath(safeFallbackPath);
      return safeFallbackPath;
    }

    const targetPath = resolveFeedReturnPath(normalizedOrigin, fallbackPath);
    logFeedDebug("closeFeedSelection:navigate-resolved", {
      targetPath,
    });
    navigateToPath(targetPath);
    return targetPath;
  };

  return {
    openFeedDetail,
    openFeedMedia: openFeedDetail,
    closeFeedSelection,
    closeFeedDetail: closeFeedSelection,
    closeFeedMedia: closeFeedSelection,
  };
}

export default createFeedNavigationContract;
