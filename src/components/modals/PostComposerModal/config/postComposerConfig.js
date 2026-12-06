import { translateStatic } from "@/i18n/translation";

/**
 * Exported shared constant used by frontend consumers.
 * @type {*}
 */
export const POST_COMPOSER_MODAL_TITLE = "composer.createNewsTitle";
/**
 * Exported shared constant used by frontend consumers.
 * @type {*}
 */
export const POST_COMPOSER_MODAL_ARIA_LABEL = "composer.addNewsAriaLabel";

/**
 * Exported shared constant used by frontend consumers.
 * @type {*}
 */
export const POST_COMPOSER_LIMITS = {
  contentMaxLength: 1000,
  mediaMaxItems: 4,
};

/**
 * Exported shared constant used by frontend consumers.
 * @type {*}
 */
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

/**
 * Finds the crop preset that matches a stored media aspect-ratio label.
 *
 * Stored media may keep labels with or without whitespace, so matching is
 * normalized instead of relying on exact UI text.
 *
 * @param {string} label Aspect-ratio label such as "1 / 1" or "16/9".
 * @returns {object|null} Matching crop option, or null when the label is not a
 * supported composer preset.
 */
export const findCropOptionByAspect = (label) => {
  if (!label) return null;
  const normalizedLabel = normalizeRatioLabel(label);
  return (
    CROP_RATIO_OPTIONS.find(
      (option) => normalizeRatioLabel(option.aspectLabel) === normalizedLabel
    ) ?? null
  );
};
