import {
  buildFeedMediaViewerPath,
  buildForosTabPath,
  buildHistorialTabPath,
  buildListPath,
  buildOpinionPath,
  buildPostPath,
  buildProfilePath,
  buildTrendPath,
} from "../../app/navigation/config/detailRoutes.config";

function asObject(value) {
  return value && typeof value === "object" && !Array.isArray(value) ? value : {};
}

function normalizeOriginViewKey(value) {
  if (typeof value !== "string") return "";
  return value.trim();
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

  const entityId = options.entityId ?? base.postId ?? base.opinionId ?? null;
  if (entityId) {
    if (options.entityType === "opinion" || base.opinionId) {
      normalized.opinionId = entityId;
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

function buildOriginDefaults({ activeSection, activeTrendId, activeProfileHandle, getViewState }) {
  if (activeSection === "Explorar" && activeTrendId) {
    const originViewKey = `trend-${activeTrendId}`;
    return {
      originViewKey,
      originSnapshot: getViewState(originViewKey, { scrollTop: 0, selectedPostId: null, selectedOpinionId: null }),
    };
  }

  if (activeSection === "Explorar") {
    return {
      originViewKey: "explore-search",
      originSnapshot: getViewState("explore-search", {
        activeTab: "top",
        scrollTop: 0,
        selectedPostId: null,
        selectedOpinionId: null,
        searchQuery: "",
      }),
    };
  }

  if (activeSection === "Historial") {
    return {
      originViewKey: "history",
      originSnapshot: getViewState("history", { activeTab: "posts", scrollTop: 0, selectedPostId: null }),
    };
  }

  if (activeSection === "Listas") {
    return {
      originViewKey: "lists",
      originSnapshot: getViewState("lists", {
        scrollTop: 0,
        activeListId: null,
        selectedPostId: null,
      }),
    };
  }

  if (activeSection === "Perfil" && activeProfileHandle) {
    const originViewKey = `profile:${activeProfileHandle}`;
    return {
      originViewKey,
      originSnapshot: getViewState(originViewKey, {
        scrollTop: 0,
        selectedPostId: null,
        selectedOpinionId: null,
        activeTab: "posts",
      }),
    };
  }

  if (activeSection === "Foros") {
    return {
      originViewKey: "foros",
      originSnapshot: getViewState("foros", {
        activeTab: "inicio",
        scrollTop: 0,
        activeForumId: null,
        selectedOpinionId: null,
        selectedNewsId: null,
        selectedPostId: null,
      }),
    };
  }

  return {
    originViewKey: "home",
    originSnapshot: getViewState("home", { scrollTop: 0, selectedPostId: null, selectedMediaId: null }),
  };
}

export function resolveFeedReturnPath(detailOrigin, fallbackPath = "/home") {
  const normalized = normalizeDetailOrigin(detailOrigin);
  if (!normalized) return fallbackPath;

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
      return `/news/${originSnapshot.selectedNewsId}`;
    }
    if (originSnapshot?.activeForumId) {
      return `/foros/${originSnapshot.activeForumId}`;
    }
    return buildForosTabPath(originSnapshot?.activeTab ?? "inicio");
  }

  return "/home";
}

export function createFeedNavigationContract({
  activeSection,
  activeTrendId,
  activeProfileHandle,
  getViewState,
  rememberViewState,
  navigateToPath,
} = {}) {
  const buildDetailOrigin = ({ entityType, entityId, mediaId = null, originViewKey, originSnapshot }) => {
    const defaults = buildOriginDefaults({ activeSection, activeTrendId, activeProfileHandle, getViewState });
    const snapshotBase = asObject(originSnapshot ?? defaults.originSnapshot);
    const selectionPatch =
      entityType === "opinion"
        ? { selectedOpinionId: entityId, selectedPostId: null, selectedNewsId: null }
        : { selectedPostId: entityId };

    return normalizeDetailOrigin(
      {
        originViewKey: originViewKey ?? defaults.originViewKey,
        originSnapshot: {
          ...snapshotBase,
          ...selectionPatch,
          ...(mediaId ? { selectedMediaId: mediaId } : {}),
        },
      },
      { entityType, entityId, mediaId }
    );
  };

  const openFeedDetail = ({ entityType = "post", entity, options = {} } = {}) => {
    const entityId = entity?.routeId ?? entity?.id ?? entity ?? null;
    if (!entityId) return null;

    const mediaId = options?.mediaId ?? null;
    const basePath = entityType === "opinion" ? buildOpinionPath(entityId) : buildPostPath(entityId);
    const detailOrigin = buildDetailOrigin({
      entityType,
      entityId,
      mediaId,
      originViewKey: options?.originViewKey,
      originSnapshot: options?.originSnapshot,
    });

    navigateToPath?.(mediaId ? buildFeedMediaViewerPath(basePath, mediaId) : basePath, {
      state: { detailOrigin },
    });
    rememberViewState?.(detailOrigin.originViewKey, detailOrigin.originSnapshot);
    return detailOrigin;
  };

  const openFeedMedia = ({ entityType = "post", entity, mediaId, options = {} } = {}) =>
    openFeedDetail({ entityType, entity, options: { ...options, mediaId } });

  const closeFeedDetail = ({ detailOrigin, fallbackPath = "/home", replace = false } = {}) => {
    const targetPath = resolveFeedReturnPath(detailOrigin, fallbackPath);
    navigateToPath?.(targetPath, { replace });
    return targetPath;
  };

  const closeFeedMedia = ({ detailOrigin, fallbackPath = "/home" } = {}) =>
    closeFeedDetail({ detailOrigin, fallbackPath, replace: true });

  return {
    openFeedDetail,
    openFeedMedia,
    closeFeedDetail,
    closeFeedMedia,
  };
}

export default createFeedNavigationContract;
