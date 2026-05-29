import { NEWS_COMPOSER_LIMITS } from "../config/newsComposerConfig";

/**
 * Normalizes free-form composer text before validation or payload creation.
 *
 * @param {unknown} value Raw text-like value.
 * @returns {string} Trimmed string value.
 */
export function normalizeComposerText(value) {
  return String(value ?? "").trim();
}

/**
 * Returns the root entry followed by any additional composer pages.
 *
 * @param {object} [draft={}] Composer draft.
 * @returns {Array<object>} Ordered entries validated and published together.
 */
export function getComposerEntries(draft = {}) {
  return [draft, ...(draft.pages ?? [])];
}

/**
 * Evaluates the content and attachment state for one composer entry.
 *
 * Media is capped to the public composer limit here so validation and payload
 * creation use the same attachment set.
 *
 * @param {object} [entry={}] Composer entry.
 * @returns {object} Limited media plus derived validation booleans.
 */
export function evaluateComposerEntry(entry = {}) {
  const mediaItems = Array.isArray(entry.mediaItems) ? entry.mediaItems : [];
  const linkItems = Array.isArray(entry.linkItems) ? entry.linkItems : [];
  const limitedMediaItems = mediaItems.slice(0, NEWS_COMPOSER_LIMITS.mediaMaxItems);
  const hasAttachments = limitedMediaItems.length > 0 || linkItems.length > 0;
  const contentIsEmpty = !normalizeComposerText(entry.contentValue);
  const attachmentsAreEmpty = !hasAttachments;

  return {
    limitedMediaItems,
    hasAttachments,
    contentIsEmpty,
    attachmentsAreEmpty,
  };
}

/**
 * Checks whether any composer entry violates publication requirements.
 *
 * @param {Array<object>} [entries=[]] Root entry plus page entries.
 * @param {object} [options]
 * @param {boolean} [options.shouldRequireAttachments] Whether each entry needs
 * at least one media item or link.
 * @returns {boolean} True when at least one entry is invalid.
 */
export function hasInvalidComposerEntries(entries = [], { shouldRequireAttachments } = {}) {
  return entries.some((entry) => {
    const { contentIsEmpty, attachmentsAreEmpty } = evaluateComposerEntry(entry);
    return contentIsEmpty || (shouldRequireAttachments && attachmentsAreEmpty);
  });
}

/**
 * Returns a draft copy with validation flags applied to every entry.
 *
 * @param {object} [draft={}] Composer draft.
 * @param {object} [options]
 * @param {boolean} [options.shouldRequireAttachments] Whether missing
 * attachments should be marked as errors.
 * @returns {object} Draft copy with content and attachment error flags.
 */
export function markComposerDraftValidation(draft = {}, { shouldRequireAttachments } = {}) {
  const entries = getComposerEntries(draft);
  const nextPages = (draft.pages ?? []).map((page, index) => {
    const target = entries[index + 1] ?? page;
    const { contentIsEmpty, attachmentsAreEmpty } = evaluateComposerEntry(target);
    return {
      ...page,
      contentError: contentIsEmpty,
      attachmentError: shouldRequireAttachments ? attachmentsAreEmpty : false,
    };
  });
  const { contentIsEmpty, attachmentsAreEmpty } = evaluateComposerEntry(draft);

  return {
    ...draft,
    contentError: contentIsEmpty,
    attachmentError: shouldRequireAttachments ? attachmentsAreEmpty : false,
    pages: nextPages,
  };
}

/**
 * Converts editable media items into the publish payload media shape.
 *
 * @param {Array<object>} [mediaItems=[]] Composer media items.
 * @returns {Array<object>} Serializable media payload.
 */
export function buildComposerMediaPayload(mediaItems = []) {
  return mediaItems.map((item) => {
    const payload = {
      id: item.id,
      name: item.name,
      type: item.type,
      previewUrl: item.previewUrl,
      aspectRatio: item.aspectRatio ?? null,
      objectFit: item.objectFit ?? null,
      crop: item.crop ?? null,
    };

    if (item.mediaId ?? item.metadata?.id) {
      payload.mediaId = item.mediaId ?? item.metadata.id;
    }
    if (item.url) {
      payload.url = item.url;
    }
    if (item.metadata) {
      payload.metadata = item.metadata;
    }

    return payload;
  });
}

/**
 * Builds the publish payload for one additional composer page.
 *
 * @param {object} [page={}] Composer page entry.
 * @param {number} index Page index in the draft.
 * @param {object} [options]
 * @param {Function} [options.timestampFactory=Date.now] Timestamp factory used
 * to create deterministic ids in tests.
 * @returns {object} Serializable page payload.
 */
export function buildComposerPagePayload(page = {}, index, { timestampFactory = Date.now } = {}) {
  const { limitedMediaItems } = evaluateComposerEntry(page);
  const pageTopic = normalizeComposerText(page.topicValue);

  return {
    id: `draft-page-modal-${index}-${timestampFactory()}`,
    topic: pageTopic || null,
    text: normalizeComposerText(page.contentValue),
    media: buildComposerMediaPayload(limitedMediaItems),
    links: (page.linkItems ?? []).map((item) => item.url),
  };
}

/**
 * Builds the final payload sent by the news composer submit flow.
 *
 * The payload keeps news, opinion, forum visibility, attachments, links, and
 * pages in a single object so callers do not need to know how draft state is
 * split across modal subcomponents.
 *
 * @param {object} [params]
 * @param {object} [params.composerDraft={}] Current composer draft.
 * @param {"noticia"|"opinion"} params.composerMode Active composer mode.
 * @param {"default"|"ama"|"debate"|"poll"} params.opinionType Opinion subtype.
 * @param {object|null} [params.pollPayload=null] Poll payload when publishing a
 * poll opinion.
 * @param {Array<string>} [params.selectedForumIds=[]] Selected forum audience.
 * @param {Function} [params.timestampFactory=Date.now] Timestamp factory used
 * to create deterministic page ids in tests.
 * @returns {object} Publish payload.
 */
export function buildNewsComposerPayload({
  composerDraft = {},
  composerMode,
  opinionType,
  pollPayload = null,
  selectedForumIds = [],
  timestampFactory = Date.now,
} = {}) {
  const topic = normalizeComposerText(composerDraft.topicValue);
  const { limitedMediaItems } = evaluateComposerEntry(composerDraft);

  return {
    mode: composerMode,
    opinion:
      composerMode === "opinion"
        ? {
            type: opinionType,
            poll: opinionType === "poll" ? pollPayload : null,
          }
        : null,
    topic: topic || null,
    text: normalizeComposerText(composerDraft.contentValue),
    media: buildComposerMediaPayload(limitedMediaItems),
    links: (composerDraft.linkItems ?? []).map((item) => item.url),
    forumVisibility:
      selectedForumIds.length > 0
        ? {
            forumIds: selectedForumIds,
            onlyInForum: selectedForumIds.length === 1,
          }
        : null,
    pages: (composerDraft.pages ?? []).map((page, index) =>
      buildComposerPagePayload(page, index, { timestampFactory })
    ),
  };
}

