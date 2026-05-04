import { NEWS_COMPOSER_LIMITS } from "./newsComposerConfig";

export function normalizeComposerText(value) {
  return String(value ?? "").trim();
}

export function getComposerEntries(draft = {}) {
  return [draft, ...(draft.pages ?? [])];
}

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

export function hasInvalidComposerEntries(entries = [], { shouldRequireAttachments } = {}) {
  return entries.some((entry) => {
    const { contentIsEmpty, attachmentsAreEmpty } = evaluateComposerEntry(entry);
    return contentIsEmpty || (shouldRequireAttachments && attachmentsAreEmpty);
  });
}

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

export function buildComposerMediaPayload(mediaItems = []) {
  return mediaItems.map((item) => ({
    id: item.id,
    name: item.name,
    type: item.type,
    previewUrl: item.previewUrl,
    aspectRatio: item.aspectRatio ?? null,
    objectFit: item.objectFit ?? null,
    crop: item.crop ?? null,
  }));
}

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

