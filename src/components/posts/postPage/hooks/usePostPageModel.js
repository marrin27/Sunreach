import { useMemo } from "react";

import { formatAbsoluteTime, formatRelativeTime } from "@/utils/date";
import { getUserByIdOrHandle } from "@/features/user/repositories/selectors";
import { resolvePublishedAt } from "@/contracts/dateResolution";
import {
  applyPostEntityMediaContract,
  normalizeMediaCollection,
} from "../../shared/media/normalizeMediaItem";

function firstNonEmptyValue(...values) {
  return values.find(
    (value) => value !== null && value !== undefined && String(value).trim() !== ""
  );
}

/**
 * Layer 2 of the post-page contract: entity to render-model derivation.
 *
 * The post card and the detail panel both need the same answers from a post:
 * who wrote it, what it says, which media it carries, which links it has, and
 * what its reputation state is. Each used to derive these separately — with,
 * in the detail panel's case, a second media pipeline that read the raw entity
 * and produced a different shape than the card's. That divergence is why the
 * two renderers drifted.
 *
 * This hook is the single derivation point. It is pure with respect to its
 * inputs: same entity plus same options yields the same model, so both
 * renderers observe the same identity, media and page metadata.
 *
 * Reputation is injected by the caller. Whether a row shows
 * reputation is a parent policy — a detail page row must not
 * resolve it, because only the primary row owns that status.
 *
 * Media has two legitimate shapes, so the builder is injectable rather than
 * hardcoded. The feed card needs a plain normalized grid; the detail panel needs
 * items tagged with `origin`/`pageId`/`pageIndex` so its viewer can resolve the
 * clicked item across a multi-page post. Both are still the same derivation
 * step, so it belongs here — but which shape a surface needs is the caller's
 * decision, not this hook's.
 *
 * @param {object} params
 * @param {object|null|undefined} params.entity Post entity being rendered.
 * @param {string} [params.entityType="news"] Entity type, used in media ids.
 * @param {Function|null} [params.resolveReputation=null] Reputation
 * resolver supplied by the caller. The shared layer never derives
 * reputation itself; each surface owns its reputation pipeline.
 * @param {object|null} [params.authorOverride=null] Pre-resolved author
 * profile. When provided, user lookup is skipped.
 * @param {Function|null} [params.buildMediaItems=null] Optional
 * `(entity, entryIndex) => mediaItems` builder. Defaults to the shared
 * normalized media pipeline.
 * @param {number} [params.entryIndex=0] Page index passed to `buildMediaItems`.
 * @returns {object} Render model for one post surface.
 */
/**
 * Exported React hook that provides the current module state or behavior.
 * @returns {Object} Hook state, derived values, and actions where applicable.
 */
export default function usePostPageModel({
  entity,
  entityType = "news",
  resolveReputation = null,
  authorOverride = null,
  buildMediaItems = null,
  entryIndex = 0,
}) {
  const identity = useMemo(() => {
    if (!entity) {
      return null;
    }

    const author = entity.author ?? entity.createdBy ?? {};
    const authorId = firstNonEmptyValue(
      authorOverride?.userId,
      authorOverride?.id,
      authorOverride?._id,
      entity.authorId,
      entity.author?.userId,
      entity.author?.id,
      entity.author?._id,
      entity.createdBy?.userId,
      entity.createdBy?.id,
      entity.createdBy?._id,
      entity.userId
    );

    const resolvedUser = authorOverride
      ? null
      : getUserByIdOrHandle(authorId, entity);

    const profileSource = authorOverride ?? resolvedUser ?? author;
    const displayName = firstNonEmptyValue(
      authorOverride?.displayName,
      entity.author?.displayName,
      entity.createdBy?.displayName,
      entity.displayName,
      resolvedUser?.displayName,
      profileSource?.displayName
    ) ?? "";
    const handle = firstNonEmptyValue(
      authorOverride?.handle,
      entity.author?.handle,
      entity.createdBy?.handle,
      entity.handle,
      resolvedUser?.handle,
      profileSource?.handle
    ) ?? "";
    const avatarUrl = firstNonEmptyValue(
      authorOverride?.avatarUrl,
      authorOverride?.avatar,
      entity.author?.avatarUrl,
      entity.author?.avatar,
      entity.createdBy?.avatarUrl,
      entity.createdBy?.avatar,
      entity.avatarUrl,
      entity.avatar,
      resolvedUser?.avatarUrl,
      resolvedUser?.avatar,
      profileSource?.avatarUrl,
      profileSource?.avatar
    ) ?? "";
    const profile = {
      ...(profileSource && typeof profileSource === "object" ? profileSource : {}),
      ...(authorId ? { id: String(authorId), userId: String(authorId), authorId: String(authorId) } : {}),
      displayName,
      handle,
      avatarUrl,
    };

    return {
      id: authorId ? String(authorId) : "",
      authorId: authorId ? String(authorId) : "",
      displayName,
      handle,
      avatarUrl,
      profile,
    };
  }, [authorOverride, entity]);

  const publishedAt = useMemo(
    () => (entity ? resolvePublishedAt(entity) : null),
    [entity]
  );

  const timestamps = useMemo(
    () => ({
      relativeLabel: publishedAt ? formatRelativeTime(publishedAt) : "",
      absoluteLabel: publishedAt ? formatAbsoluteTime(publishedAt) : "",
    }),
    [publishedAt]
  );

  const mediaItems = useMemo(() => {
    if (!entity) {
      return [];
    }

    if (typeof buildMediaItems === "function") {
      return buildMediaItems(entity, entryIndex) ?? [];
    }

    const unified = applyPostEntityMediaContract(entity);
    return normalizeMediaCollection(
      [
        ...(unified.media ? [unified.media] : []),
        ...(Array.isArray(unified.attachments?.media) ? unified.attachments.media : []),
      ],
      {
        idFactory: (_, index) =>
          `${unified.id ?? entityType}-media-${index}`,
        defaultAlt: "Contenido adjunto",
      }
    );
  }, [buildMediaItems, entity, entityType, entryIndex]);

  const links = useMemo(
    () => (Array.isArray(entity?.attachments?.links) ? entity.attachments.links : []),
    [entity]
  );

  // Reputation is injected by the caller: the shared derivation layer
  // stays entity-agnostic and never imports a domain reputation pipeline.
  const reputationState = useMemo(
    () => (resolveReputation && entity ? resolveReputation(entity) : null),
    [entity, resolveReputation]
  );

  return {
    identity,
    publishedAt,
    relativeTimeLabel: timestamps.relativeLabel,
    absoluteTimeLabel: timestamps.absoluteLabel,
    bodyText: entity?.text ?? entity?.context ?? "",
    mediaItems,
    links,
    reputationState,
    stats: entity?.stats ?? null,
  };
}
