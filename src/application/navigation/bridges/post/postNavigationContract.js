/**
 * Shared post navigation contract.
 *
 * This module is the bridge between UI post adapters and route-level detail
 * pages. It captures the opener's view memory before navigation, normalizes
 * origin payloads, and gives every close action one return-path contract.
 */
import { createPostSelection, normalizePostSelection } from "./postSelection";
import {
  normalizePostEntity,
  normalizeForumRef,
} from "./entityNormalizers";
import {
  asObject,
  buildPathFromOrigin,
  normalizeOriginViewKey,
  normalizeRoutePath,
  resolveOriginViewKey,
  sanitizeRouteSegment,
} from "@/application/navigation/originViewPaths";
import PostRouteService from "./postRouteService";
import { capturePostOriginScroll } from "./postScrollMemory";
import { postEntityResolver as defaultPostEntityResolver } from "@/features/posts/repositories/postEntity.repository";
import { HOME_PATH } from "@/application/routing/paths";
import { dbg } from "@/utils/debugPost404";

function summarizePostForDebug(post) {
  if (!post || typeof post !== "object") return null;

  const media = Array.isArray(post.attachments?.media) ? post.attachments.media : [];
  return {
    id: post.id ?? null,
    _id: post._id ?? null,
    entityId: post.entityId ?? null,
    publicId: post.publicId ?? null,
    type: post.type ?? null,
    authorId: post.authorId ?? post.createdBy?.id ?? null,
    handle: post.handle ?? post.createdBy?.handle ?? null,
    container: post.container
      ? {
          type: post.container.type ?? null,
          id: post.container.id ?? null,
          routeId: post.container.routeId ?? null,
        }
      : null,
    forum: post.forum
      ? {
          id: post.forum.id ?? null,
          routeId: post.forum.routeId ?? null,
          routeSlug: post.forum.routeSlug ?? null,
        }
      : null,
    mediaCount: media.length,
    firstMedia: media[0]
      ? {
          id: media[0].id ?? null,
          _id: media[0]._id ?? null,
          type: media[0].type ?? null,
        }
      : null,
  };
}

/**
 * Builds the state payload used to persist selected post entity data.
 *
 * @param {Object|null} selection - Post selection candidate.
 * @returns {Object} Page-memory selection payload.
 */
function buildSelectionStatePayload(selection) {
  const normalized = normalizePostSelection(selection);
  if (!normalized) {
    return {
      postSelection: null,
    };
  }

  return {
    postSelection: normalized,
  };
}

/**
 * Resolves the post entity id from the supported entity shapes.
 *
 * @param {string} entityType - Post entity type.
 * @param {Object} entity - Post entity candidate.
 * @returns {string} Sanitized entity id or empty string.
 */
function resolvePostEntityId(entityType, entity) {
  const normalized = normalizePostEntity(entity);
  return normalized ? sanitizeRouteSegment(normalized.id) : "";
}

/**
 * Builds forum route context from a post entity when it carries forum metadata.
 *
 * @param {Object} [entity={}] - Post entity candidate.
 * @returns {Object|null} Forum route context or null.
 */
function resolveForumRouteContextFromEntity(entity = {}) {
  const forumRef = normalizeForumRef(entity);
  if (!forumRef) return null;

  return { forum: sanitizeRouteSegment(forumRef.routeId), scopeType: "forum" };
}

/**
 * Resolves the route context used when opening a post entity from routed views.
 *
 * Explicit options win. Forums infer forum scope from the entity so detail
 * routes stay in forum URLs instead of falling back to author scope.
 *
 * @param {Object} config - Routed open config.
 * @param {string} config.originViewKey - View key that opened the entity.
 * @param {Object} config.entity - Requested post entity.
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
 * Prefers the injected `getCurrentPath` callback (from the router adapter)
 * over direct `window.location` access, keeping the function testable and
 * router-agnostic.
 *
 * @param {Function} [getCurrentPath] Optional callback returning the current path.
 * @returns {string|null} Normalized current path or null during SSR.
 */
function resolveBrowserCurrentPath(getCurrentPath) {
  let browserPath;
  if (typeof getCurrentPath === "function") {
    browserPath = getCurrentPath();
  } else if (typeof window !== "undefined") {
    const pathname = window.location?.pathname ?? "";
    const search = window.location?.search ?? "";
    browserPath = `${pathname}${search}`;
  } else {
    return null;
  }
  return normalizeRoutePath(browserPath, "");
}

/**
 * Canonical post-detail origin shape.
 *
 * The origin stores enough information to restore the previous view and selected
 * post entity without requiring detail routes to know the opening interface.
 *
 * @typedef {Object} PostDetailOrigin
 * @property {string} [originViewKey] - Stable view-state owner key.
 * @property {string} [originPath] - Path to return to when closing detail.
 * @property {string} [entityType] - Post entity type ("news"|"opinion").
 * @property {string} [entityId] - Post entity id.
 * @property {string} [mediaId] - Active media id, when opening media.
 * @property {Object} [snapshot] - View-state snapshot captured before opening.
 */

/**
 * Port interface for post entity resolution.
 *
 * Application code depends on this interface rather than directly on
 * features repositories, breaking the inverted dependency.
 *
 * @typedef {Object} PostEntityResolverPort
 * @property {Function} resolveScoped - Resolves a post entity by type and ID within a scope context.
 * @property {string} resolveScoped.type - Entity type ("news"|"opinion").
 * @property {string|number} resolveScoped.id - Entity ID or publicId.
 * @property {Object} [resolveScoped.scopeContext] - Route/scope context.
 * @returns {Promise<Object|null>} Resolved entity or null.
 */

/**
 * Returns true only for defined, non-empty values.
 *
 * Unlike `??`, empty strings are treated as absent so they never short-circuit
 * fallback resolution.
 *
 * @param {*} value - Candidate value.
 * @returns {boolean} True when the value is defined and non-empty.
 */
function hasValue(value) {
  return value !== undefined && value !== null && String(value).trim() !== "";
}

/**
 * Normalizes the origin metadata attached to post detail navigation.
 *
 * The origin stores enough information to restore the previous view and selected
 * post entity without requiring detail routes to know the opening interface.
 *
 * @param {Object|null} detailOrigin - Existing origin metadata.
 * @param {Object} [options={}] - Override values from the current navigation.
 * @returns {Object|null} Normalized detail origin or null when no origin exists.
 */
export function normalizeDetailOrigin(detailOrigin, options = {}) {
  const base = asObject(detailOrigin);
  const basePostSelection = asObject(base.postSelection);

  const postSelection = normalizePostSelection(
    hasValue(options.postSelection) ? options.postSelection : hasValue(base.postSelection) ? base.postSelection : null,
    {
      type: hasValue(options.entityType) ? options.entityType : hasValue(base.entityType) ? base.entityType : undefined,
      id: hasValue(options.entityId) ? options.entityId : hasValue(base.entityId) ? base.entityId : undefined,
      ownerViewKey:
        hasValue(options.originViewKey)
          ? options.originViewKey
          : hasValue(base.originViewKey)
            ? base.originViewKey
            : hasValue(basePostSelection.ownerViewKey)
              ? basePostSelection.ownerViewKey
              : basePostSelection.origin,
      originPath:
        hasValue(options.originPath) ? options.originPath : hasValue(base.originPath) ? base.originPath : undefined,
      snapshot:
        hasValue(options.originSnapshot) ? options.originSnapshot : hasValue(base.originSnapshot) ? base.originSnapshot : undefined,
      mediaId: hasValue(options.mediaId) ? options.mediaId : hasValue(base.mediaId) ? base.mediaId : undefined,
    }
  );
  const normalizedOriginViewKey = normalizeOriginViewKey(
    hasValue(options.originViewKey)
      ? options.originViewKey
      : hasValue(base.originViewKey)
        ? base.originViewKey
        : hasValue(postSelection?.ownerViewKey)
          ? postSelection.ownerViewKey
          : hasValue(postSelection?.origin)
            ? postSelection.origin
            : undefined
  );

  if (!normalizedOriginViewKey && !postSelection) {
    return null;
  }

  const entityType = sanitizeRouteSegment(
    hasValue(options.entityType) ? options.entityType : hasValue(base.entityType) ? base.entityType : ""
  );
  const rawOriginPath =
    hasValue(options.originPath) ? options.originPath : hasValue(base.originPath) ? base.originPath : "";
  const originPath = rawOriginPath && String(rawOriginPath).trim() ? normalizeRoutePath(rawOriginPath, HOME_PATH) : "";
  const mediaId = sanitizeRouteSegment(hasValue(options.mediaId) ? options.mediaId : hasValue(base.mediaId) ? base.mediaId : "");
  const snapshotOverride =
    hasValue(options.originSnapshot) ? options.originSnapshot : hasValue(base.originSnapshot) ? base.originSnapshot : undefined;
  const snapshot = asObject(snapshotOverride);
  const state = hasValue(options.state) ? options.state : hasValue(base.state) ? base.state : undefined;
  const normalizedPostSelection = postSelection
    ? normalizePostSelection(postSelection, {
        ownerViewKey: normalizedOriginViewKey,
        originPath: originPath || HOME_PATH,
        snapshot: snapshotOverride,
        mediaId,
      })
    : null;

  return {
    ...(normalizedOriginViewKey ? { originViewKey: normalizedOriginViewKey } : {}),
    ...(hasValue(state) ? { state } : {}),
    ...(snapshot && Object.keys(snapshot).length > 0 ? { snapshot } : {}),
    ...(Object.keys(snapshot).length > 0 ? { originSnapshot: snapshot } : {}),
    ...(normalizedPostSelection ? { postSelection: normalizedPostSelection } : {}),
    ...(normalizedPostSelection?.type ? { entityType: normalizedPostSelection.type } : {}),
    ...(normalizedPostSelection?.id ? { entityId: normalizedPostSelection.id } : {}),
    ...(originPath ? { originPath } : {}),
    ...(mediaId ? { mediaId } : {}),
  };
}

/**
 * Resolves the route that should be opened when closing post detail.
 *
 * Origin paths win. If absent, the path is reconstructed from the stored owner
 * view key and snapshot, falling back to the provided fallback route.
 *
 * @param {Object|null} detailOrigin - Detail origin metadata.
 * @param {string} [fallbackPath=HOME_PATH] - Fallback route.
 * @returns {string} Safe return route.
 */
export function resolvePostReturnPath(detailOrigin, fallbackPath = HOME_PATH) {
  const normalizedOrigin = normalizeDetailOrigin(detailOrigin);
  if (!normalizedOrigin) {
    return normalizeRoutePath(fallbackPath, HOME_PATH);
  }

  // 1. detailOrigin.state (direct return path from navigation state)
  if (hasValue(normalizedOrigin.state)) {
    const candidate = normalizeRoutePath(normalizedOrigin.state, "");
    if (candidate) {
      return candidate;
    }
  }

  // 2. originPath
  if (hasValue(normalizedOrigin.originPath)) {
    const candidate = normalizeRoutePath(normalizedOrigin.originPath, "");
    if (candidate) {
      return candidate;
    }
  }

  // 3. page memory by originViewKey -> buildPathFromOrigin
  const ownerViewKey =
    normalizeOriginViewKey(normalizedOrigin.postSelection?.ownerViewKey) ||
    normalizeOriginViewKey(normalizedOrigin.originViewKey);
  const postSelectionSnapshot = asObject(normalizedOrigin.postSelection?.snapshot);
  const ownerSnapshot =
    Object.keys(postSelectionSnapshot).length > 0 ? postSelectionSnapshot : asObject(normalizedOrigin.originSnapshot);
  const reconstructedPath = buildPathFromOrigin(ownerViewKey, ownerSnapshot);
  if (reconstructedPath) {
    return reconstructedPath;
  }

  // 4. fallback
  const ownerFallbackPath = buildPathFromOrigin(ownerViewKey, {});

  return normalizeRoutePath(fallbackPath, ownerFallbackPath || HOME_PATH);
}

/**
 * Creates a no-op post navigation contract for missing navigation dependencies.
 *
 * @returns {Object} Disabled navigation handlers.
 */
export function createDisabledPostNavigationResult() {
  const closePostSelection = ({ fallbackPath = HOME_PATH } = {}) => fallbackPath;

  return {
    openPostDetail: () => null,
    openPostMedia: () => null,
    closePostSelection,
    closePostDetail: closePostSelection,
    closePostMedia: closePostSelection,
  };
}

/**
 * Creates the post navigation contract shared by list views and detail routes.
 *
 * The contract captures origin state before opening a detail route, resolves the
 * canonical post entity, builds scoped paths, and restores the previous view
 * when the user closes detail or media.
 *
 * @param {Object} config - Contract dependencies.
 * @param {string} config.activeSection - Current application section.
 * @param {string} config.activeUserHandle - Active profile handle, when scoped.
 * @param {string} config.activeTrendId - Active trend id, when scoped.
 * @param {Function} config.getViewState - Reads stored view state by key.
 * @param {Function} config.rememberViewState - Persists view state by key.
 * @param {Function} config.navigateToPath - Navigation function used by the app shell.
 * @param {PostEntityResolverPort} [config.postEntityResolver] - Post entity resolver port.
 *   Defaults to the shared `postEntityResolver` singleton.
 * @returns {Object} Post detail/media open and close handlers.
 */
export function createPostNavigationContract({
  activeSection,
  activeUserHandle,
  activeTrendId,
  getViewState,
  rememberViewState,
  navigateToPath,
  getCurrentPath,
  postEntityResolver = defaultPostEntityResolver,
} = {}) {
  if (typeof navigateToPath !== "function") {
    return createDisabledPostNavigationResult();
  }

  const openPostDetail = async ({ entityType, entity, options = {} } = {}) => {
    const normalizedEntityType = sanitizeRouteSegment(entityType);
    const entityId = resolvePostEntityId(normalizedEntityType, entity || options.entity);
    dbg("navigation:open-request", {
      requestedType: entityType ?? null,
      normalizedType: normalizedEntityType || null,
      resolvedEntityId: entityId || null,
      requestedPost: summarizePostForDebug(entity || options.entity),
      mediaId: options.mediaId ?? null,
      mediaType: options.mediaType ?? null,
      originPath: options.originPath ?? null,
    });

    if (!normalizedEntityType || !entityId) {
      dbg("navigation:open-rejected", {
        reason: "missing-type-or-id",
        normalizedType: normalizedEntityType || null,
        resolvedEntityId: entityId || null,
      });
      return null;
    }

    const origin = prepareOrigin({ entityType: normalizedEntityType, entity, options });
    if (!origin) {
      dbg("navigation:open-rejected", { reason: "origin-unavailable" });
      return null;
    }

    const requestedPostEntity = asObject(entity || options.entity);
    const canonical = await resolveCanonical({
      normalizedEntityType,
      entityId,
      requestedPostEntity,
      originViewKey: origin.originViewKey,
      options,
    });
    if (!canonical) {
      dbg("navigation:open-rejected", {
        reason: "canonical-resolution-failed",
        entityId,
        originViewKey: origin.originViewKey,
      });
      return null;
    }
    dbg("navigation:canonical-resolved", {
      entityId,
      originViewKey: origin.originViewKey,
      routeContext: canonical.routeContext,
      scopeContext: canonical.scopeContext,
      requestedPost: summarizePostForDebug(requestedPostEntity),
      canonicalPost: summarizePostForDebug(canonical.postEntity),
    });

    const targetPath = buildTarget({
      normalizedEntityType,
      entityId,
      postEntity: canonical.postEntity,
      routeContext: canonical.routeContext,
      commentId: origin.commentId,
      mediaId: origin.mediaId,
      originPath: origin.originPath,
      options,
    });
    if (!targetPath) {
      dbg("navigation:open-rejected", {
        reason: "target-path-unavailable",
        entityId,
        canonicalPost: summarizePostForDebug(canonical.postEntity),
      });
      return null;
    }
    dbg("navigation:target", {
      entityId,
      targetPath,
      mediaId: origin.mediaId,
      detailOriginPath: origin.originPath,
    });

    navigateToPath(targetPath, {
      state: {
        detailOrigin: origin.detailOrigin,
        postEntity: canonical.postEntity,
      },
    });

    return origin.detailOrigin;
  };

  /**
   * Prepares origin state before opening post detail.
   *
   * @param {Object} config - Origin preparation config.
   * @param {string} config.entityType - Sanitized entity type.
   * @param {Object|null} config.entity - Post entity candidate.
   * @param {Object} [config.options={}] - Navigation options.
   * @returns {Object|null} Origin state or null when resolution fails.
   */
  function prepareOrigin({ entityType, entity, options = {} }) {
    const originViewKey = resolveOriginViewKey(activeSection, activeUserHandle, activeTrendId);
    const originSnapshot = typeof getViewState === "function" ? asObject(getViewState(originViewKey, {})) : {};
    const mediaId = sanitizeRouteSegment(options.mediaId);
    const commentId = sanitizeRouteSegment(options.commentId);
    const currentPath = normalizeRoutePath(
      options.currentPath ?? options.fromPath ?? resolveBrowserCurrentPath(getCurrentPath),
      ""
    );
    const originPathCandidate =
      options.originPath !== undefined && options.originPath !== null && String(options.originPath).trim() !== ""
        ? options.originPath
        : currentPath !== undefined && currentPath !== null && String(currentPath).trim() !== ""
          ? currentPath
          : buildPathFromOrigin(originViewKey, originSnapshot);
    const originPath = normalizeRoutePath(originPathCandidate ?? HOME_PATH, HOME_PATH);
    capturePostOriginScroll(originPath);

    const postSelection = createPostSelection({
      type: entityType,
      id: resolvePostEntityId(entityType, entity || options.entity),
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
      postSelection,
      mediaId,
    });

    if (typeof rememberViewState === "function") {
      try {
        rememberViewState(originViewKey, {
          ...originSnapshot,
          ...buildSelectionStatePayload(postSelection),
        });
      } catch {
        // ignore
      }
    }

    return {
      originViewKey,
      originSnapshot,
      originPath,
      postSelection,
      detailOrigin,
      mediaId,
      commentId,
    };
  }

  /**
   * Resolves the canonical post entity and route context.
   *
   * @param {Object} config - Canonical resolution config.
   * @param {string} config.normalizedEntityType - Sanitized entity type.
   * @param {string} config.entityId - Resolved entity id.
   * @param {Object} config.requestedPostEntity - Originally requested entity.
   * @param {string} config.originViewKey - Active origin view key.
   * @param {Object} [config.options={}] - Navigation options.
   * @returns {Object|null} `{ postEntity, routeContext, scopeContext }` or null.
   */
  async function resolveCanonical({ normalizedEntityType, entityId, requestedPostEntity, originViewKey, options = {} }) {
    const routeContext = resolveRoutedOpenRouteContext({
      originViewKey,
      entity: requestedPostEntity,
      options,
    });
    const scopeContext = routeContext
      ? { scopeType: routeContext.scopeType === "forum" ? "forum" : "handle", forum: routeContext.forum, handle: routeContext.handle }
      : null;
    const canonicalPostEntity = await postEntityResolver.resolveScoped(
      normalizedEntityType,
      entityId,
      scopeContext
    );
    dbg("navigation:resolver-result", {
      entityType: normalizedEntityType,
      entityId,
      scopeContext,
      resolved: Boolean(canonicalPostEntity),
      canonicalPost: summarizePostForDebug(canonicalPostEntity),
    });
    const canonicalPublicId = normalizePostEntity(canonicalPostEntity)?.publicId;
    const requestedPublicId = normalizePostEntity(requestedPostEntity)?.publicId;
    const postEntity = {
      ...requestedPostEntity,
      ...asObject(canonicalPostEntity),
      publicId: hasValue(canonicalPublicId) ? canonicalPublicId : requestedPublicId,
    };

    if (!postEntity?.id) {
      return null;
    }

    return { postEntity, routeContext, scopeContext };
  }

  /**
   * Builds the target navigation path for post detail or media.
   *
   * @param {Object} config - Target building config.
   * @param {string} config.normalizedEntityType - Sanitized entity type.
   * @param {string} config.entityId - Resolved entity id.
   * @param {Object} config.postEntity - Canonical post entity.
   * @param {Object|null} config.routeContext - Route context.
   * @param {string} config.commentId - Sanitized comment id.
   * @param {string} config.mediaId - Sanitized media id.
   * @param {string} config.originPath - Origin return path.
   * @param {Object} [config.options={}] - Navigation options.
   * @returns {string|null} Target path or null when building fails.
   */
  function buildTarget({ normalizedEntityType, entityId, postEntity, routeContext, commentId, mediaId, originPath, options = {} }) {
    const detailPath = PostRouteService.buildDetailPath({
      entityType: normalizedEntityType,
      entityId: postEntity.publicId || entityId,
      routeContext,
      entity: postEntity,
      commentId,
    });
    const rawTargetPath = mediaId
      ? PostRouteService.buildMediaPath({
          basePath: detailPath,
          mediaId,
          mediaType: options.mediaType ?? "photo",
        })
      : detailPath;
    if (!rawTargetPath) {
      return null;
    }

    return PostRouteService.appendReturnTo(rawTargetPath, originPath);
  }

  const closePostSelection = ({ detailOrigin = null, fallbackPath = HOME_PATH } = {}) => {
    const normalizedOrigin = normalizeDetailOrigin(detailOrigin);

    if (!normalizedOrigin) {
      const safeFallbackPath = normalizeRoutePath(fallbackPath, HOME_PATH);
      navigateToPath(safeFallbackPath, { replace: true });
      return safeFallbackPath;
    }

    const targetPath = resolvePostReturnPath(normalizedOrigin, fallbackPath);
    navigateToPath(targetPath, { replace: true });
    return targetPath;
  };

  return {
    openPostDetail,
    openPostMedia: openPostDetail,
    closePostSelection,
    closePostDetail: closePostSelection,
    closePostMedia: closePostSelection,
  };
}

export default createPostNavigationContract;