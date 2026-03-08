import {
  createFeedDetailRouter,
  normalizeDetailOrigin,
  resolveFeedClosePolicy,
} from "../../app/navigation/core/feedDetailRouter";

function asObject(value) {
  return value && typeof value === "object" && !Array.isArray(value) ? value : {};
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
  return resolveFeedClosePolicy({ detailOrigin, fallbackPath });
}

export function createFeedNavigationContract({
  activeSection,
  activeTrendId,
  activeProfileHandle,
  getViewState,
  rememberViewState,
  navigateToPath,
} = {}) {
  const router = createFeedDetailRouter({ navigateToPath, rememberViewState });

  const buildDetailOrigin = ({ entityType, entityId, mediaId = null, originViewKey, originSnapshot }) => {
    const defaults = buildOriginDefaults({ activeSection, activeTrendId, activeProfileHandle, getViewState });
    const snapshotBase = asObject(originSnapshot ?? defaults.originSnapshot);
    const selectionPatch =
      entityType === "opinion"
        ? { selectedOpinionId: entityId, selectedPostId: null, selectedNewsId: null }
        : entityType === "news"
          ? { selectedNewsId: entityId, selectedPostId: null, selectedOpinionId: null }
          : { selectedPostId: entityId, selectedOpinionId: null, selectedNewsId: null };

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

  const openFeedDetail = ({ entityType = "post", entity, entityId, options = {} } = {}) => {
    const resolvedEntityId = entityId ?? entity?.routeId ?? entity?.id ?? entity ?? null;
    if (!resolvedEntityId) return null;

    const mediaId = options?.mediaId ?? null;
    const detailOrigin = buildDetailOrigin({
      entityType,
      entityId: resolvedEntityId,
      mediaId,
      originViewKey: options?.originViewKey,
      originSnapshot: options?.originSnapshot,
    });

    return router.openFeedDetail({
      entityType,
      entityId: resolvedEntityId,
      mediaId,
      origin: detailOrigin,
    });
  };

  const openFeedMedia = ({ entityType = "post", entity, mediaId, options = {} } = {}) =>
    openFeedDetail({ entityType, entity, options: { ...options, mediaId } });

  const closeFeedDetail = ({ detailOrigin, fallbackPath = "/home" } = {}) =>
    router.closeFeedDetail({ detailOrigin, fallbackPath });

  const closeFeedMedia = ({ detailOrigin, fallbackPath = "/home" } = {}) =>
    router.closeFeedMedia({ detailOrigin, fallbackPath });

  return {
    openFeedDetail,
    openFeedMedia,
    closeFeedDetail,
    closeFeedMedia,
  };
}

export { normalizeDetailOrigin };

export default createFeedNavigationContract;
