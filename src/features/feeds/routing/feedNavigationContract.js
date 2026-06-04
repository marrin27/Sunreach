/**
 * Shared feed navigation contract.
 *
 * This module is the bridge between UI feed adapters and route-level detail
 * pages. It captures the opener's view memory before navigation, normalizes
 * legacy origin payloads, and gives every close action one return-path contract.
 */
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
import { HOME_PATH } from "@/application/navigation/paths";

function logFeedDebug() {}

/**
 * Reads small browser history details used by feed navigation debug logging.
 *
 * @returns {Object} History length and current path, or null values on the server.
 */
function readHistoryDebugInfo() {
  if (typeof window === "undefined") {
    return { historyLength: null, currentPath: null };
  }

  return {
    historyLength: window.history.length ?? null,
    currentPath: `${window.location.pathname ?? "/"}${window.location.search ?? ""}`,
  };
}

/**
 * Checks whether a value is a non-empty string after trimming.
 *
 * @param {*} value - Candidate value.
 * @returns {boolean} True for non-empty strings.
 */
function isNonEmptyString(value) {
  return typeof value === "string" && value.trim().length > 0;
}

/**
 * Returns a plain object or an empty object for invalid input.
 *
 * @param {*} value - Candidate value.
 * @returns {Object} Plain object value or empty fallback.
 */
function asObject(value) {
  return value && typeof value === "object" && !Array.isArray(value) ? value : {};
}

/**
 * Extracts a feed selection from legacy detail-origin fields.
 *
 * @param {Object} [source={}] - Detail origin-like source.
 * @returns {Object|null} Feed selection for news/opinion ids, or null.
 */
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

/**
 * Builds the state payload used to persist selected feed entity data.
 *
 * @param {Object|null} selection - Feed selection candidate.
 * @returns {Object} Page-memory selection payload.
 */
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

/**
 * Builds legacy detail-origin id fields from normalized selection state.
 *
 * @param {Object|null} selection - Feed selection candidate.
 * @returns {Object} `{ newsId }`, `{ opinionId }`, or empty object.
 */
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

/**
 * Resolves the feed entity id from the supported entity shapes.
 *
 * @param {string} entityType - Feed entity type.
 * @param {Object} entity - Feed entity candidate.
 * @returns {string} Sanitized entity id or empty string.
 */
function resolveFeedEntityId(entityType, entity) {
  const normalizedEntity = asObject(entity);
  const idCandidate = normalizedEntity.id ?? normalizedEntity.newsId ?? normalizedEntity.opinionId ?? null;

  return sanitizeRouteSegment(idCandidate);
}

/**
 * Builds forum route context from a feed entity when it carries forum metadata.
 *
 * @param {Object} [entity={}] - Feed entity candidate.
 * @returns {Object|null} Forum route context or null.
 */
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

/**
 * Resolves the route context used when opening a feed entity from routed views.
 *
 * Explicit options win. Forums infer forum scope from the entity so detail
 * routes stay in forum URLs instead of falling back to author scope.
 *
 * @param {Object} config - Routed open config.
 * @param {string} config.originViewKey - View key that opened the entity.
 * @param {Object} config.entity - Requested feed entity.
 * @param {Object} config.options - Open options.
 * @returns {Object|null} Route context override or null.
 */
function resolveRoutedOpenRouteContext({ originViewKey, entity, options } = {}) {
  if (options?.routeContext) {
    return options.routeContext;
  }

  if (originViewKey === "forums") {
    return resolveForumRouteContextFromEntity(entity);
  }

  return null;
}

/**
 * Resolves the current browser path when running on the client.
 *
 * @returns {string|null} Normalized current path or null during SSR.
 */
function resolveBrowserCurrentPath() {
  if (typeof window === "undefined") {
    return null;
  }

  const pathname = window.location?.pathname ?? "";
  const search = window.location?.search ?? "";
  const browserPath = `${pathname}${search}`;
  return normalizeRoutePath(browserPath, "");
}

/**
 * Normalizes the origin metadata attached to feed detail navigation.
 *
 * The origin stores enough information to restore the previous view and selected
 * feed entity without requiring detail routes to know the opening interface.
 *
 * @param {Object|null} detailOrigin - Existing origin metadata.
 * @param {Object} [options={}] - Override values from the current navigation.
 * @returns {Object|null} Normalized detail origin or null when no origin exists.
 */
export function normalizeDetailOrigin(detailOrigin, options = {}) {
  const base = asObject(detailOrigin);

  // Old callers stored `newsId`/`opinionId` directly on detailOrigin. New callers
  // store `feedSelection`; normalize both into one shape before return routing.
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

  // Keep legacy id fields in the normalized payload while also exposing the
  // canonical `feedSelection` object. Some page memories still read the former.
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

/**
 * Resolves the route that should be opened when closing feed detail.
 *
 * Origin paths win. If absent, the path is reconstructed from the stored owner
 * view key and snapshot, falling back to the provided fallback route.
 *
 * @param {Object|null} detailOrigin - Detail origin metadata.
 * @param {string} [fallbackPath=HOME_PATH] - Fallback route.
 * @returns {string} Safe return route.
 */
export function resolveFeedReturnPath(detailOrigin, fallbackPath = HOME_PATH) {
  const normalizedOrigin = normalizeDetailOrigin(detailOrigin);
  if (!normalizedOrigin) {
    return normalizeRoutePath(fallbackPath, HOME_PATH);
  }

  // Explicit origin paths are the most precise source because they include
  // current tab/query state exactly as it appeared before opening detail.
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

/**
 * Creates a no-op feed navigation contract for missing navigation dependencies.
 *
 * @returns {Object} Disabled navigation handlers.
 */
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

/**
 * Creates the feed navigation contract shared by list views and detail routes.
 *
 * The contract captures origin state before opening a detail route, resolves the
 * canonical feed entity, builds scoped paths, and restores the previous view
 * when the user closes detail or media.
 *
 * @param {Object} config - Contract dependencies.
 * @param {string} config.activeSection - Current application section.
 * @param {string} config.activeProfileHandle - Active profile handle, when scoped.
 * @param {string} config.activeTrendId - Active trend id, when scoped.
 * @param {Function} config.getViewState - Reads stored view state by key.
 * @param {Function} config.rememberViewState - Persists view state by key.
 * @param {Function} config.navigateToPath - Navigation function used by the app shell.
 * @returns {Object} Feed detail/media open and close handlers.
 */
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

    // Persist the selection alongside the opener snapshot before route change.
    // Closing detail can then restore both the previous list state and the item
    // that launched the detail panel.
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

    // Route paths are built from canonical entities when available so forum-only
    // records and hydrated profile/list projections keep their intended scope.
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
    if (!rawTargetPath) {
      return null;
    }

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
