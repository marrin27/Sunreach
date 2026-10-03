import { useMemo } from "react";

import { formatAbsoluteTime, formatRelativeTime } from "@/utils/date";
import { getUserByIdOrHandle } from "@/features/user/repositories/selectors";
import { resolvePublishedAt } from "@/contracts/dateResolution";
import { getReputationState } from "../news/reputationState";
import {
  applyPostEntityMediaContract,
  normalizeMediaCollection,
} from "./media/normalizeMediaItem";

/**
 * Layer 2 of the post-view contract: entity to render-model derivation.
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
 * Reputation is passed through rather than enabled/disabled here. Whether a row
 * shows reputation is a parent policy — a detail page row must not recalculate
 * it, because only the primary row owns that status.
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
 * @param {boolean} [params.showReputation=false] Whether to derive reputation.
 * @param {object|null} [params.authorOverride=null] Pre-resolved author
 * profile. When provided, user lookup is skipped.
 * @param {Function|null} [params.buildMediaItems=null] Optional
 * `(entity, entryIndex) => mediaItems` builder. Defaults to the shared
 * normalized media pipeline.
 * @param {number} [params.entryIndex=0] Page index passed to `buildMediaItems`.
 * @returns {object} Render model for one post surface.
 */
export default function usePostViewModel({
  entity,
  entityType = "news",
  showReputation = false,
  authorOverride = null,
  buildMediaItems = null,
  entryIndex = 0,
}) {
  const identity = useMemo(() => {
    if (!entity) {
      return null;
    }

    const displayName =
      entity.displayName ?? entity.author?.displayName ?? entity.createdBy?.displayName ?? "";
    const handle =
      entity.handle ?? entity.author?.handle ?? entity.createdBy?.handle ?? "";
    const avatarUrl =
      entity.avatarUrl ??
      entity.avatar ??
      entity.author?.avatarUrl ??
      entity.author?.avatar ??
      entity.createdBy?.avatarUrl ??
      entity.createdBy?.avatar ??
      "";

    const resolvedUser = authorOverride
      ? null
      : getUserByIdOrHandle(entity.authorId ?? entity.createdBy?._id ?? entity._id, entity);

    const profile = resolvedUser ?? entity;

    return {
      displayName: profile?.displayName ?? displayName,
      handle: profile?.handle ?? handle,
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

  const reputationState = useMemo(
    () => (showReputation && entity ? getReputationState(entity) : null),
    [entity, showReputation]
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
