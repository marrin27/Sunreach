import {
  buildFeedMediaViewerPath,
  buildForosTabPath,
  buildHistorialTabPath,
  buildListPath,
  buildNewsPath,
  buildOpinionPath,
  buildPostPath,
  buildProfilePath,
  buildTrendPath,
} from "../config/detailRoutes.config";

function asObject(value) {
  return value && typeof value === "object" && !Array.isArray(value) ? value : {};
}

function normalizeOriginViewKey(value) {
  if (typeof value !== "string") return "";
  return value.trim();
}

function normalizeEntityId(value) {
  if (value === null || value === undefined) return "";
  return String(value).trim();
}

export function normalizeDetailOrigin(detailOrigin, options = {}) {
  const base = asObject(detailOrigin);
  const normalizedOriginViewKey = normalizeOriginViewKey(
    options.originViewKey ?? base.originViewKey
  );

  if (!normalizedOriginViewKey) {
    return null;
  }

  const normalized = {
    originViewKey: normalizedOriginViewKey,
    originSnapshot: asObject(options.originSnapshot ?? base.originSnapshot),
  };

  const entityType = options.entityType ?? (base.opinionId ? "opinion" : base.newsId ? "news" : "post");
  const entityId = options.entityId ?? base.postId ?? base.opinionId ?? base.newsId ?? null;
  if (entityId) {
    if (entityType === "opinion") {
      normalized.opinionId = entityId;
    } else if (entityType === "news") {
      normalized.newsId = entityId;
    } else {
      normalized.postId = entityId;
    }
  }

  const mediaId = options.mediaId ?? base.mediaId ?? null;
  if (mediaId) {
    normalized.mediaId = mediaId;
  }

  return normalized;
}

function resolveCanonicalDetailPath(entityType, entityId, mediaId = null) {
  if (entityType === "opinion") {
    return buildOpinionPath(entityId);
  }

  if (entityType === "news") {
    return buildNewsPath(entityId);
  }

  const postPath = buildPostPath(entityId);
  if (mediaId) {
    return buildFeedMediaViewerPath(postPath, mediaId);
  }

  return postPath;
}

export function resolveFeedClosePolicy({ detailOrigin, fallbackPath = "/home" } = {}) {
  const normalized = normalizeDetailOrigin(detailOrigin);
  if (!normalized) {
    return fallbackPath;
  }

  const { originViewKey, originSnapshot } = normalized;

  if (originViewKey.startsWith("profile:")) {
    const profileHandle = originViewKey.replace("profile:", "");
    return buildProfilePath(profileHandle, originSnapshot?.activeTab ?? null);
  }

  if (originViewKey.startsWith("trend-")) {
    return buildTrendPath(originViewKey.replace("trend-", ""));
  }

  if (originViewKey === "explore-search" || originViewKey === "explore") {
    return "/explorar";
  }

  if (originViewKey === "history") {
    return buildHistorialTabPath(originSnapshot?.activeTab ?? "posts");
  }

  if (originViewKey === "lists") {
    if (originSnapshot?.activeListId) {
      return buildListPath(originSnapshot.activeListId);
    }
    return "/listas";
  }

  if (originViewKey === "foros") {
    if (originSnapshot?.selectedOpinionId) {
      return buildOpinionPath(originSnapshot.selectedOpinionId);
    }
    if (originSnapshot?.selectedNewsId) {
      return buildNewsPath(originSnapshot.selectedNewsId);
    }
    if (originSnapshot?.activeForumId) {
      return `/foros/${originSnapshot.activeForumId}`;
    }
    return buildForosTabPath(originSnapshot?.activeTab ?? "inicio");
  }

  return fallbackPath;
}

export function createFeedDetailRouter({ navigateToPath, rememberViewState } = {}) {
  const navigate = (path, state, options = {}) => {
    if (typeof navigateToPath !== "function" || !path) {
      return;
    }

    navigateToPath(path, {
      ...options,
      ...(state ? { state } : {}),
    });
  };

  const openFeedDetail = ({ entityType = "post", entityId, mediaId = null, origin } = {}) => {
    const normalizedEntityId = normalizeEntityId(entityId);
    if (!normalizedEntityId) return null;

    const detailOrigin = normalizeDetailOrigin(origin, {
      entityType,
      entityId: normalizedEntityId,
      mediaId,
    });

    if (!detailOrigin) {
      return null;
    }

    rememberViewState?.(detailOrigin.originViewKey, detailOrigin.originSnapshot);

    const detailPath = resolveCanonicalDetailPath(entityType, normalizedEntityId, mediaId);
    navigate(detailPath, { detailOrigin });

    return detailOrigin;
  };

  const closeFeedDetail = ({ detailOrigin, fallbackPath = "/home" } = {}) => {
    const targetPath = resolveFeedClosePolicy({ detailOrigin, fallbackPath });
    const normalizedOrigin = normalizeDetailOrigin(detailOrigin);

    navigate(targetPath, normalizedOrigin ? { detailOrigin: normalizedOrigin } : undefined, { replace: true });

    return targetPath;
  };

  const closeFeedMedia = ({ detailOrigin, fallbackPath = "/home" } = {}) => {
    const targetPath = resolveFeedClosePolicy({ detailOrigin, fallbackPath });
    const normalizedOrigin = normalizeDetailOrigin(detailOrigin);

    navigate(targetPath, normalizedOrigin ? { detailOrigin: normalizedOrigin } : undefined, { replace: true });

    return targetPath;
  };

  return {
    openFeedDetail,
    closeFeedDetail,
    closeFeedMedia,
  };
}

export default createFeedDetailRouter;
