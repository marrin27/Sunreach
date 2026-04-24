import { translateStatic } from "../../../shared/i18n/translateStatic";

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

export const createComposerDraft = () => ({
  ...createComposerEntry(),
  pages: [],
  activePageIndex: null,
  isPublishing: false,
});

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

const buildComposerEntryFromNews = (entry, prefix = "news") => {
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

export const buildComposerDraftFromNews = (news) => ({
  ...buildComposerEntryFromNews(news, news?.id ?? "news"),
  pages: Array.isArray(news?.pages)
    ? news.pages.map((page, index) =>
        buildComposerEntryFromNews(page, `${news?.id ?? "news"}-page-${index}`)
      )
    : [],
  activePageIndex: null,
  isPublishing: false,
});

export const isOpinionPresetNews = (presetNews) =>
  Boolean(
    presetNews?.context != null ||
      (presetNews?.type && String(presetNews.type).toLowerCase() === "opinion")
  );

export const resolveOpinionTypeFromPresetNews = (presetNews) => {
  if (Array.isArray(presetNews?.poll?.options) && presetNews.poll.options.length > 0) {
    return "poll";
  }
  const format = String(presetNews?.format ?? "").toLowerCase();
  if (format === "ama" || format === "debate" || format === "poll") {
    return format;
  }
  return "default";
};

export const resolvePollOptionsFromPresetNews = (presetNews) => {
  const options = Array.isArray(presetNews?.poll?.options)
    ? presetNews.poll.options.map((option) => (option?.label ?? "").trim()).filter(Boolean)
    : [];

  if (!options.length) {
    return ["", ""];
  }

  return options;
};

export const CROP_RATIO_OPTIONS = [
  {
    id: "square",
    label: translateStatic("composer.crop.square", {}, "Recorte cuadrado (1:1)"),
    aspectLabel: "1 / 1",
    ratio: 1,
  },
  {
    id: "portrait",
    label: translateStatic("composer.crop.portrait", {}, "Recorte vertical (4:5)"),
    aspectLabel: "4 / 5",
    ratio: 4 / 5,
  },
  {
    id: "landscape",
    label: translateStatic("composer.crop.landscape", {}, "Recorte horizontal (16:9)"),
    aspectLabel: "16 / 9",
    ratio: 16 / 9,
  },
];

const normalizeRatioLabel = (label) =>
  typeof label === "string" ? label.replace(/\s+/g, "") : "";

export const findCropOptionByAspect = (label) => {
  if (!label) return null;
  const normalizedLabel = normalizeRatioLabel(label);
  return (
    CROP_RATIO_OPTIONS.find(
      (option) => normalizeRatioLabel(option.aspectLabel) === normalizedLabel
    ) ?? null
  );
};
