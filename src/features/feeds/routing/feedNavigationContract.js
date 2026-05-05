import { createFeedSelection, normalizeFeedSelection } from "./feedSelection";
import {
  buildPathFromOrigin,
  normalizeOriginViewKey,
  normalizeRoutePath,
  resolveOriginViewKey,
  sanitizeRouteSegment,
} from "./feedRouteState";
import FeedRouteService from "@/features/feeds/routing/feedRouteService";
import { resolveFeedRouteContext } from "./feedRouteContext";
import { resolveFeedEntity } from "@/features/feeds/repositories/feedEntityRepository";
import { HOME_PATH } from "@/application/routing/routePaths";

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

function readSelectionFromDetailOrigin(source = {}) {
  const input = asObject(source);

  const newsId = sanitizeRouteSegment(input.newsId ?? input.selectedNewsId);
  if (newsId) {
    return createFeedSelection({ type: "news", id: newsId });
  }

  const opinionId = sanitizeRouteSegment(input.opinionId ?? input.selectedOpinionId);
  if (opinionId) {
    return createFeedSelection({ type: "opinion", id: opinionId });
  }

  return null;
}

function buildSelectionStatePayload(selection) {
  const normalized = normalizeFeedSelection(selection);
  if (!normalized) {
    return {
      selectedFeedEntity: null,
      feedSelection: null,
    };
  }

  return {
    selectedFeedEntity: normalized,
    feedSelection: normalized,
  };
}

function buildDetailOriginEntityFields(selection) {
  const normalized = normalizeFeedSelection(selection);
  if (!normalized) return {};

  if (normalized.type === "news") {
    return { newsId: normalized.id };
  }

  if (normalized.type === "opinion") {
    return { opinionId: normalized.id };
  }

  return {};
}

function resolveFeedEntityId(entityType, entity) {
  const normalizedEntity = asObject(entity);
  const idCandidate = normalizedEntity.id ?? normalizedEntity.newsId ?? normalizedEntity.opinionId ?? null;

  return sanitizeRouteSegment(idCandidate);
}

function resolveForumRouteContextFromEntity(entity = {}) {
  const normalizedEntity = asObject(entity);
  const forumCandidate =
    normalizedEntity.forum?.routeId ??
    normalizedEntity.forumId ??
    normalizedEntity.forum?.id ??
    normalizedEntity.forumName ??
    normalizedEntity.forumTitle ??
    normalizedEntity.forum?.title ??
    null;
  const forum = sanitizeRouteSegment(forumCandidate);

  if (!forum) {
    return null;
  }

  return { forum, scopeType: "forum" };
}

function resolveRoutedOpenRouteContext({ originViewKey, entity, options } = {}) {
  if (options?.routeContext) {
    return options.routeContext;
  }

  if (originViewKey === "forums") {
    return resolveForumRouteContextFromEntity(entity);
  }

  return null;
}

function resolveBrowserCurrentPath() {
  if (typeof window === "undefined") {
    return null;
  }

  const pathname = window.location?.pathname ?? "";
  const search = window.location?.search ?? "";
  const browserPath = `${pathname}${search}`;
  return normalizeRoutePath(browserPath, "");
}

export function normalizeDetailOrigin(detailOrigin, options = {}) {
  const base = asObject(detailOrigin);
  const feedSelection = normalizeFeedSelection(
    options.feedSelection ??
      base.feedSelection ??
      readSelectionFromDetailOrigin({
        newsId: options.newsId ?? base.newsId,
        opinionId: options.opinionId ?? base.opinionId,
      }),
    {
      type: options.entityType ?? base.entityType,
      id: options.entityId ?? base.entityId ?? options.newsId ?? base.newsId ?? options.opinionId ?? base.opinionId,
      ownerViewKey:
        options.originViewKey ?? base.originViewKey ?? base.feedSelection?.ownerViewKey ?? base.feedSelection?.origin,
      originPath: options.originPath ?? base.originPath,
      snapshot: options.originSnapshot ?? base.originSnapshot,
      mediaId: options.mediaId ?? base.mediaId,
    }
  );
  const normalizedOriginViewKey = normalizeOriginViewKey(
    options.originViewKey ?? base.originViewKey ?? feedSelection?.ownerViewKey ?? feedSelection?.origin
  );

  if (!normalizedOriginViewKey && !feedSelection) {
    return null;
  }

  const entityType = sanitizeRouteSegment(options.entityType ?? base.entityType);
  const rawOriginPath = options.originPath ?? base.originPath;
  const originPath = rawOriginPath ? normalizeRoutePath(rawOriginPath, HOME_PATH) : "";
  const mediaId = sanitizeRouteSegment(options.mediaId ?? base.mediaId);
  const normalizedFeedSelection = feedSelection
    ? normalizeFeedSelection(feedSelection, {
        ownerViewKey: normalizedOriginViewKey,
        originPath: originPath || HOME_PATH,
        snapshot: options.originSnapshot ?? base.originSnapshot,
        mediaId,
      })
    : null;

  return {
    ...(normalizedOriginViewKey ? { originViewKey: normalizedOriginViewKey } : {}),
    originSnapshot: asObject(options.originSnapshot ?? base.originSnapshot),
    ...(normalizedFeedSelection ? { feedSelection: normalizedFeedSelection } : {}),
    ...(normalizedFeedSelection?.type ? { entityType: normalizedFeedSelection.type } : {}),
    ...(normalizedFeedSelection?.id ? { entityId: normalizedFeedSelection.id } : {}),
    ...(originPath ? { originPath } : {}),
    ...buildDetailOriginEntityFields(normalizedFeedSelection),
    ...(entityType && !normalizedFeedSelection ? { entityType } : {}),
    ...(mediaId ? { mediaId } : {}),
  };
}

export function resolveFeedReturnPath(detailOrigin, fallbackPath = HOME_PATH) {
  const normalizedOrigin = normalizeDetailOrigin(detailOrigin);
  if (!normalizedOrigin) {
    return normalizeRoutePath(fallbackPath, HOME_PATH);
  }

  if (isNonEmptyString(normalizedOrigin.originPath)) {
    return normalizeRoutePath(normalizedOrigin.originPath, HOME_PATH);
  }

  const ownerViewKey =
    normalizeOriginViewKey(normalizedOrigin.feedSelection?.ownerViewKey) ||
    normalizeOriginViewKey(normalizedOrigin.originViewKey);
  const feedSelectionSnapshot = asObject(normalizedOrigin.feedSelection?.snapshot);
  const ownerSnapshot =
    Object.keys(feedSelectionSnapshot).length > 0 ? feedSelectionSnapshot : asObject(normalizedOrigin.originSnapshot);
  const reconstructedPath = buildPathFromOrigin(ownerViewKey, ownerSnapshot);
  if (reconstructedPath) {
    return reconstructedPath;
  }

  const ownerFallbackPath = buildPathFromOrigin(ownerViewKey, {});

  return normalizeRoutePath(fallbackPath, ownerFallbackPath || HOME_PATH);
}

function createDisabledFeedNavigationResult() {
  const closeFeedSelection = ({ fallbackPath = HOME_PATH } = {}) => fallbackPath;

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
    const normalizedEntityType = sanitizeRouteSegment(entityType);
    const entityId = resolveFeedEntityId(normalizedEntityType, entity || options.entity);

    if (!normalizedEntityType || !entityId) {
      return null;
    }

    const originViewKey = resolveOriginViewKey(activeSection, activeProfileHandle, activeTrendId);
    const originSnapshot = typeof getViewState === "function" ? asObject(getViewState(originViewKey, {})) : {};
    const mediaId = sanitizeRouteSegment(options.mediaId);
    const currentPath = normalizeRoutePath(
      options.currentPath ?? options.fromPath ?? resolveBrowserCurrentPath(),
      ""
    );
    const originPath = normalizeRoutePath(
      options.originPath ?? currentPath ?? buildPathFromOrigin(originViewKey, originSnapshot) ?? HOME_PATH,
      HOME_PATH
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

    if (typeof rememberViewState === "function") {
      rememberViewState(originViewKey, {
        ...originSnapshot,
        ...buildSelectionStatePayload(feedSelection),
      });
    }

    const requestedFeedEntity = asObject(entity || options.entity);
    const routeContext = resolveRoutedOpenRouteContext({
      originViewKey,
      entity: requestedFeedEntity,
      options,
    });
    const canonicalFeedEntity =
      resolveFeedEntity(normalizedEntityType, entityId, { routeContext }) ??
      requestedFeedEntity;
    const feedEntity = asObject(canonicalFeedEntity);

    if (!feedEntity?.id) {
      return null;
    }

    const resolvedRouteContext = resolveFeedRouteContext({
      entityType: normalizedEntityType,
      entity: feedEntity,
      routeContext,
    });
    const detailPath = FeedRouteService.buildDetailPath({
      entityType: normalizedEntityType,
      entityId,
      routeContext: resolvedRouteContext,
      entity: feedEntity,
    });
    const rawTargetPath = mediaId
      ? FeedRouteService.buildMediaPath({
          basePath: detailPath,
          mediaId,
          mediaType: options.mediaType ?? "photo",
        })
      : detailPath;
    const targetPath = FeedRouteService.appendReturnTo(rawTargetPath, originPath);
    if (!targetPath) {
      return null;
    }

    navigateToPath(targetPath, {
      state: {
        detailOrigin,
        feedEntity,
      },
    });

    return detailOrigin;
  };

  const closeFeedSelection = ({ detailOrigin = null, fallbackPath = HOME_PATH } = {}) => {
    const normalizedOrigin = normalizeDetailOrigin(detailOrigin);
    const historyDebugInfo = readHistoryDebugInfo();
    logFeedDebug("closeFeedSelection:input", {
      detailOrigin,
      normalizedOrigin,
      fallbackPath,
      ...historyDebugInfo,
    });

    if (!normalizedOrigin) {
      const safeFallbackPath = normalizeRoutePath(fallbackPath, HOME_PATH);
      navigateToPath(safeFallbackPath, { replace: true });
      return safeFallbackPath;
    }

    const targetPath = resolveFeedReturnPath(normalizedOrigin, fallbackPath);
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
