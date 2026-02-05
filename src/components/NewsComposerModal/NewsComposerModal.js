import { POLL_DURATION_OPTIONS } from "./NewsComposerModal.data";

const DEFAULT_POLL_DURATION_ID = POLL_DURATION_OPTIONS[0]?.id ?? "1d";

export const createPollOption = (label = "") => ({
  id: `poll-option-${Date.now()}-${Math.random().toString(16).slice(2)}`,
  label,
});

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
  formatType: "news",
  pollOptions: [],
  pollDuration: DEFAULT_POLL_DURATION_ID,
});

export const createComposerDraft = () => ({
  ...createComposerEntry(),
  pages: [],
  activePageIndex: null,
  isPublishing: false,
});

export const resolveComposerMediaItems = (media, attachments = [], prefix = "post") => {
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

export const resolveComposerLinkItems = (links = [], prefix = "post") =>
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

const buildComposerEntryFromPost = (entry, prefix = "post") => ({
  ...createComposerEntry(),
  contentValue: entry?.text ?? "",
  topicValue: entry?.tone ?? "",
  topicDraft: entry?.tone ?? "",
  mediaItems: resolveComposerMediaItems(entry?.media, entry?.attachments?.media, prefix),
  linkItems: resolveComposerLinkItems(entry?.attachments?.links, prefix),
  formatType: entry?.poll ? "opinion" : "news",
  pollOptions: Array.isArray(entry?.poll?.options)
    ? entry.poll.options.map((option) => ({
        id:
          option?.id ??
          `poll-option-${Date.now()}-${Math.random().toString(16).slice(2)}`,
        label: option?.label ?? "",
      }))
    : [],
  pollDuration: DEFAULT_POLL_DURATION_ID,
});

export const buildComposerDraftFromPost = (post) => ({
  ...buildComposerEntryFromPost(post, post?.id ?? "post"),
  pages: Array.isArray(post?.pages)
    ? post.pages.map((page, index) =>
        buildComposerEntryFromPost(page, `${post?.id ?? "post"}-page-${index}`)
      )
    : [],
  activePageIndex: null,
  isPublishing: false,
});

export const CROP_RATIO_OPTIONS = [
  {
    id: "square",
    label: "Recorte cuadrado (1:1)",
    aspectLabel: "1 / 1",
    ratio: 1,
  },
  {
    id: "portrait",
    label: "Recorte vertical (4:5)",
    aspectLabel: "4 / 5",
    ratio: 4 / 5,
  },
  {
    id: "landscape",
    label: "Recorte horizontal (16:9)",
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
