import { createFeedSelection, normalizeFeedSelection } from "./feedSelection";
import {
  buildPathFromLegacyOrigin,
  normalizeLegacyOriginViewKey,
  normalizeLegacyPath,
  resolveLegacyOriginViewKey,
  sanitizeLegacySegment,
} from "./legacyFeedNavigation";
import { buildFeedEntityPath, buildFeedMediaViewerPath } from "../../app/routes/feedRouteHelpers";
import { resolveFeedRouteContext } from "./feedRouteContext";
import {
  buildLegacyDetailOriginFields,
  buildLegacySelectionPayload,
  readLegacySelection,
} from "./feedNavigationLegacyCompat";
import { resolveFeedEntity } from "../repositories/feedEntityRepository";

function logFeedDebug() {}
function readHistoryDebugInfo() {
  if (typeof window === "undefined") {
    return { historyLength: null, currentPath: null };
  }

  return {
    historyLength: window.history.length ?? null,
    currentPath: `${window.location.pathname ?? "/"}${window.location.search ?? ""}`,
  };
}

function isNonEmptyString(value) {
  return typeof value === "string" && value.trim().length > 0;
}

function asObject(value) {
  return value && typeof value === "object" && !Array.isArray(value) ? value : {};
}

function resolveFeedEntityId(entityType, entity) {
  const normalizedEntity = asObject(entity);
  const idCandidate =
    normalizedEntity.id ??
    normalizedEntity.newsId ??
    normalizedEntity.opinionId ??
    normalizedEntity.newsId;

  return sanitizeLegacySegment(idCandidate);
}

export function normalizeDetailOrigin(detailOrigin, options = {}) {
  const base = asObject(detailOrigin);
  const feedSelection = normalizeFeedSelection(
    options.feedSelection ??
      base.feedSelection ??
      readLegacySelection({
        newsId: options.newsId ?? base.newsId,
        opinionId: options.opinionId ?? base.opinionId,
      }),
    {
      type: options.entityType ?? base.entityType,
      id:
        options.entityId ??
        base.entityId ??
        options.newsId ??
        base.newsId ??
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
  const normalizedOriginViewKey = normalizeLegacyOriginViewKey(
    options.originViewKey ??
      base.originViewKey ??
      feedSelection?.ownerViewKey ??
      feedSelection?.origin
  );

  if (!normalizedOriginViewKey && !feedSelection) {
    return null;
  }

  const entityType = sanitizeLegacySegment(options.entityType ?? base.entityType);
  const newsId = sanitizeLegacySegment(options.newsId ?? base.newsId);
  const opinionId = sanitizeLegacySegment(options.opinionId ?? base.opinionId);
  const rawOriginPath = options.originPath ?? base.originPath;
  const originPath = rawOriginPath ? normalizeLegacyPath(rawOriginPath, "/home") : "";
  const mediaId = sanitizeLegacySegment(options.mediaId ?? base.mediaId);
  const normalizedFeedSelection = feedSelection
    ? normalizeFeedSelection(feedSelection, {
        ownerViewKey: normalizedOriginViewKey,
        originPath: originPath || "/home",
        snapshot: options.originSnapshot ?? base.originSnapshot,
        mediaId,
      })
    : null;

  const legacyDetailOriginFields = buildLegacyDetailOriginFields(normalizedFeedSelection);

  return {
    ...(normalizedOriginViewKey ? { originViewKey: normalizedOriginViewKey } : {}),
    originSnapshot: asObject(options.originSnapshot ?? base.originSnapshot),
    ...(normalizedFeedSelection ? { feedSelection: normalizedFeedSelection } : {}),
    ...(normalizedFeedSelection?.type ? { entityType: normalizedFeedSelection.type } : {}),
    ...(normalizedFeedSelection?.id ? { entityId: normalizedFeedSelection.id } : {}),
    ...(originPath ? { originPath } : {}),
    ...legacyDetailOriginFields,
    ...(entityType && !normalizedFeedSelection ? { entityType } : {}),
    ...(newsId && !normalizedFeedSelection ? { newsId } : {}),
    ...(opinionId && !normalizedFeedSelection ? { opinionId } : {}),
    ...(newsId && !normalizedFeedSelection ? { newsId } : {}),
    ...(mediaId ? { mediaId } : {}),
  };
}

export function resolveFeedReturnPath(detailOrigin, fallbackPath = "/home") {
  const normalizedOrigin = normalizeDetailOrigin(detailOrigin);
  if (!normalizedOrigin) {
    return normalizeLegacyPath(fallbackPath, "/home");
  }

  if (isNonEmptyString(normalizedOrigin.originPath)) {
    return normalizeLegacyPath(normalizedOrigin.originPath, "/home");
  }

  const ownerViewKey =
    normalizeLegacyOriginViewKey(normalizedOrigin.feedSelection?.ownerViewKey) ||
    normalizeLegacyOriginViewKey(normalizedOrigin.originViewKey);
  const feedSelectionSnapshot = asObject(normalizedOrigin.feedSelection?.snapshot);
  const ownerSnapshot =
    Object.keys(feedSelectionSnapshot).length > 0
      ? feedSelectionSnapshot
      : asObject(normalizedOrigin.originSnapshot);
  const reconstructedPath = buildPathFromLegacyOrigin(ownerViewKey, ownerSnapshot);
  if (reconstructedPath) {
    return reconstructedPath;
  }

  const ownerFallbackPath = buildPathFromLegacyOrigin(ownerViewKey, {});

  return normalizeLegacyPath(fallbackPath, ownerFallbackPath || "/home");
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
    const normalizedEntityType = sanitizeLegacySegment(entityType);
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

    const originViewKey = resolveLegacyOriginViewKey(activeSection, activeProfileHandle, activeTrendId);
    const originSnapshot =
      typeof getViewState === "function" ? asObject(getViewState(originViewKey, {})) : {};
    const mediaId = sanitizeLegacySegment(options.mediaId);
    const originPath = normalizeLegacyPath(
      options.originPath ??
        options.currentPath ??
        options.fromPath ??
        buildPathFromLegacyOrigin(originViewKey, originSnapshot) ??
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
      rememberViewState(originViewKey, {
        ...originSnapshot,
        // @deprecated Compat temporal para vistas legacy que aún leen selectedNewsId/selectedOpinionId/selectedNewsId.
        ...buildLegacySelectionPayload(feedSelection),
      });
    }

    const requestedFeedEntity = asObject(entity || options.entity);
    const canonicalFeedEntity =
      resolveFeedEntity(normalizedEntityType, entityId) ?? requestedFeedEntity;
    const feedEntity = asObject(canonicalFeedEntity);

    if (!feedEntity?.id) {
      logFeedDebug("openFeedDetail:missing-canonical-entity", {
        targetType: normalizedEntityType,
        entityId,
      });
      return null;
    }

    const routeContext = resolveFeedRouteContext({
      entityType: normalizedEntityType,
      entity: feedEntity,
      routeContext: options.routeContext ?? null,
    });
    const detailPath = buildFeedEntityPath(normalizedEntityType, entityId, routeContext);
    const targetPath = mediaId
      ? buildFeedMediaViewerPath(detailPath, mediaId, options.mediaType ?? "photo")
      : detailPath;
    if (!targetPath) {
      logFeedDebug("openFeedDetail:missing-target-path", {
        targetType: normalizedEntityType,
        entityId,
        mediaId,
      });
      return null;
    }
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
    const historyDebugInfo = readHistoryDebugInfo();
    logFeedDebug("closeFeedSelection:input", {
      detailOrigin,
      normalizedOrigin,
      fallbackPath,
      ...historyDebugInfo,
    });

    if (!normalizedOrigin) {
      const safeFallbackPath = normalizeLegacyPath(fallbackPath, "/home");
      logFeedDebug("closeFeedSelection:navigate-fallback", {
        safeFallbackPath,
        ...historyDebugInfo,
      });
      navigateToPath(safeFallbackPath, { replace: true });
      return safeFallbackPath;
    }

    const targetPath = resolveFeedReturnPath(normalizedOrigin, fallbackPath);
    logFeedDebug("closeFeedSelection:navigate-resolved", {
      targetPath,
      ...historyDebugInfo,
    });
    navigateToPath(targetPath, { replace: true });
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
