import { translateStatic } from "../../../i18n/translateStatic";

export const NEWS_COMPOSER_MODAL_TITLE = "composer.createNewsTitle";
export const NEWS_COMPOSER_MODAL_ARIA_LABEL = "composer.addNewsAriaLabel";

export const NEWS_COMPOSER_LIMITS = {
  contentMaxLength: 1000,
  mediaMaxItems: 4,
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
