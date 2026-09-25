/**
 * Creates the editable state for one composer entry.
 *
 * The root news item and every additional page share this shape so entry-level
 * handlers can update either target with the same recipes.
 *
 * @returns {object} Empty composer entry state.
 */
export const createComposerEntry = () => ({
  contentValue: "",
  contentError: false,
  mediaItems: [],
  linkItems: [],
  isAddingLink: false,
  linkValue: "",
  attachmentError: false,
  topicValue: "",
  topicDraft: "",
  isEditingTopic: false,
});

/**
 * Creates a full modal draft with root-entry fields and page-level metadata.
 *
 * @returns {object} Empty post composer draft.
 */
export const createComposerDraft = () => ({
  ...createComposerEntry(),
  pages: [],
  activePageIndex: null,
  isPublishing: false,
});

/**
 * Converts persisted media data into editable composer media items.
 *
 * The composer accepts both a primary media field and attachment media arrays.
 * This helper merges them into the single ordered list used by the editor while
 * preserving crop and display metadata when present.
 *
 * @param {string|object|null} media Primary media source.
 * @param {Array<string|object>} [attachments=[]] Additional attachment media.
 * @param {string} [prefix="news"] Stable id prefix for generated draft items.
 * @returns {Array<object>} Composer-ready media items.
 */
export const resolveComposerMediaItems = (media, attachments = [], prefix = "news") => {
  const items = [];
  const pushItem = (source, index, isPrimary = false) => {
    if (!source) return;
    const url =
      (typeof source === "string" && source) ||
      source?.url ||
      source?.previewUrl ||
      source?.src;
    if (!url) return;

    const rawType = source?.type ?? "";
    const inferredType =
      typeof rawType === "string" && rawType.startsWith("video")
        ? "video"
        : rawType === "video"
        ? "video"
        : "image";
    const name =
      source?.name ||
      source?.alt ||
      `${isPrimary ? "principal" : "media"}-${index + 1}`;

    items.push({
      id: source?.id ?? `${prefix}-media-${index}`,
      name,
      type: inferredType,
      previewUrl: url,
      aspectRatio: source?.aspectRatio ?? null,
      objectFit: source?.objectFit ?? null,
      crop: source?.crop ?? null,
    });
  };

  pushItem(media, 0, true);
  attachments.forEach((item, index) => pushItem(item, index + 1));

  return items;
};

/**
 * Converts persisted links into editable composer link items.
 *
 * @param {Array<string|object>} [links=[]] Link URLs or link-like objects.
 * @param {string} [prefix="news"] Stable id prefix for generated draft items.
 * @returns {Array<object>} Composer-ready link items.
 */
export const resolveComposerLinkItems = (links = [], prefix = "news") =>
  links
    .map((link, index) => {
      const url = typeof link === "string" ? link : link?.url;
      if (!url) return null;
      return {
        id: `${prefix}-link-${index}`,
        url,
      };
    })
    .filter(Boolean);

/**
 * Builds one editable entry from a persisted news, opinion, or page entity.
 *
 * @param {object} entry Existing post entity or additional page.
 * @param {string} [prefix="news"] Stable id prefix for generated draft items.
 * @returns {object} Composer entry prefilled from the source entity.
 */
const buildComposerEntryFromFeed = (entry, prefix = "news") => {
  const entryText = entry?.text ?? entry?.context ?? "";
  const entryTopic = entry?.tone ?? "";
  const rawMedia = Array.isArray(entry?.media) ? entry.media : [entry?.media].filter(Boolean);
  const primaryMedia = rawMedia[0] ?? null;
  const extraMedia = rawMedia.slice(1);
  const attachmentMedia = [...extraMedia, ...(entry?.attachments?.media ?? [])];
  const entryLinks = entry?.attachments?.links ?? entry?.links ?? [];

  return {
    ...createComposerEntry(),
    contentValue: entryText,
    topicValue: entryTopic,
    topicDraft: entryTopic,
    mediaItems: resolveComposerMediaItems(primaryMedia, attachmentMedia, prefix),
    linkItems: resolveComposerLinkItems(entryLinks, prefix),
  };
};

/**
 * Builds the modal draft used when editing an existing news or opinion item.
 *
 * @param {object} news Existing post entity.
 * @returns {object} Composer draft prefilled from the entity and its pages.
 */
export const buildComposerDraftFromFeed = (news) => ({
  ...buildComposerEntryFromFeed(news, news?.id ?? "news"),
  pages: Array.isArray(news?.pages)
    ? news.pages.map((page, index) =>
        buildComposerEntryFromFeed(page, `${news?.id ?? "news"}-page-${index}`)
      )
    : [],
  activePageIndex: null,
  isPublishing: false,
});

/**
 * Detects whether a preset post entity should open in opinion mode.
 *
 * @param {object|null} presetFeed Entity passed to the composer as edit preset.
 * @returns {boolean} True when the preset follows the opinion entity shape.
 */
export const isOpinionPresetFeed = (presetFeed) =>
  Boolean(
    presetFeed?.context != null ||
      (presetFeed?.type && String(presetFeed.type).toLowerCase() === "opinion")
  );

/**
 * Resolves the opinion subtype that should be selected for an edit preset.
 *
 * @param {object|null} presetFeed Entity passed to the composer as edit preset.
 * @returns {"default"|"ama"|"debate"|"poll"} Composer opinion type.
 */
export const resolveOpinionTypeFromPresetFeed = (presetFeed) => {
  if (Array.isArray(presetFeed?.poll?.options) && presetFeed.poll.options.length > 0) {
    return "poll";
  }
  const format = String(presetFeed?.format ?? "").toLowerCase();
  if (format === "ama" || format === "debate" || format === "poll") {
    return format;
  }
  return "default";
};

/**
 * Extracts poll option labels from an opinion preset.
 *
 * The composer needs at least two editable rows even when a malformed preset
 * has no usable poll options.
 *
 * @param {object|null} presetFeed Entity passed to the composer as edit preset.
 * @returns {Array<string>} Existing poll labels or two empty rows.
 */
export const resolvePollOptionsFromPresetFeed = (presetFeed) => {
  const options = Array.isArray(presetFeed?.poll?.options)
    ? presetFeed.poll.options.map((option) => (option?.label ?? "").trim()).filter(Boolean)
    : [];

  if (!options.length) {
    return ["", ""];
  }

  return options;
};

