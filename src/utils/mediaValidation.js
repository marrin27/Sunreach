import { translateStatic } from "../i18n/translateStatic";

/**
 * Media validation rules used by composers and discussion attachments.
 * @type {Object}
 */
const MEDIA_SPECS = {
  ratioTolerance: 0.03,
  images: {
    minSizeBytes: 50 * 1024,
    maxSizeBytes: 5 * 1024 * 1024,
    minResolution: { width: 320, height: 320 },
    maxResolution: { width: 3840, height: 3840 },
    serviceMaxWidth: 1920,
    maxCoverCrop: 0.25,
    allowedRatios: [
      { width: 1, height: 1 },
      { width: 16, height: 9 },
      { width: 4, height: 5 },
    ],
    allowedTypes: ["image/jpeg", "image/png"],
  },
  videos: {
    maxDurationSeconds: 180,
    minSizeBytes: 1 * 1024 * 1024,
    maxSizeBytes: 1024 * 1024 * 1024,
    maxResolution: { width: 3840, height: 2160 },
    serviceResolution: {
      horizontal: { width: 1920, height: 1080 },
      vertical: { width: 1080, height: 1920 },
    },
    allowedRatios: [
      { width: 16, height: 9 },
      { width: 1, height: 1 },
      { width: 4, height: 5 },
    ],
    minResolutionByRatio: [
      { ratio: { width: 16, height: 9 }, minResolution: { width: 640, height: 360 } },
      { ratio: { width: 1, height: 1 }, minResolution: { width: 480, height: 480 } },
      { ratio: { width: 4, height: 5 }, minResolution: { width: 480, height: 600 } },
    ],
    allowedTypes: ["video/mp4"],
  },
};

const {
  images: imageSpecs,
  videos: videoSpecs,
} = MEDIA_SPECS;

/**
 * Builds a numeric ratio value.
 *
 * @param {Object} ratio - Ratio descriptor.
 * @returns {number} Width divided by height.
 */
const buildRatioValue = (ratio) => ratio.width / ratio.height;

/**
 * Builds the displaand thebel stored with normalized media metadata.
 *
 * @param {Object} ratio - Ratio descriptor.
 * @returns {string} Ratio label.
 */
const buildRatioLabel = (ratio) => `${ratio.width} / ${ratio.height}`;

/**
 * Finds the closest allowed aspect ratio for a media size.
 *
 * @param {number} width - Media width.
 * @param {number} height - Media height.
 * @param {Array<Object>} ratios - Allowed ratio descriptors.
 * @returns {Object|null} Closest ratio descriptor or null.
 */
const findClosestRatio = (width, height, ratios) => {
  if (!width || !height || !ratios?.length) return null;
  const ratioValue = width / height;
  return ratios.reduce((closest, ratio) => {
    if (!closest) return ratio;
    const currentDiff = Math.abs(ratioValue - buildRatioValue(ratio));
    const closestDiff = Math.abs(ratioValue - buildRatioValue(closest));
    return currentDiff < closestDiff ? ratio : closest;
  }, null);
};

/**
 * Loads image dimensions from a browser File object.
 *
 * @param {File} file - Image file.
 * @returns {Promise<Object>} Natural width and height.
 */
const loadImageMetadata = (file) =>
  new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const image = new Image();

    image.onload = () => {
      resolve({ width: image.naturalWidth, height: image.naturalHeight });
      URL.revokeObjectURL(url);
    };

    image.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error(translateStatic("media.errors.readImage", {}, "No se pudo leer la imagen")));
    };

    image.src = url;
  });

/**
 * Loads video dimensions and duration from a browser File object.
 *
 * @param {File} file - Video file.
 * @returns {Promise<Object>} Video width, height, and duration.
 */
const loadVideoMetadata = (file) =>
  new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const video = document.createElement("video");

    video.preload = "metadata";
    video.onloadedmetadata = () => {
      resolve({
        width: video.videoWidth,
        height: video.videoHeight,
        duration: video.duration,
      });
      URL.revokeObjectURL(url);
    };

    video.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error(translateStatic("media.errors.readVideo", {}, "No se pudo leer el video")));
    };

    video.src = url;
  });

/**
 * Validates an image file against format, size, and resolution constraints.
 *
 * @param {File} file - Image file.
 * @returns {Promise<Object>} Validation result with optional aspect ratio and object fit.
 */
const validateImageFile = async (file) => {
  if (!imageSpecs.allowedTypes.includes(file.type)) {
    return { isValid: false, reason: "format" };
  }

  if (file.size < imageSpecs.minSizeBytes) {
    return { isValid: false, reason: "size-min" };
  }

  if (file.size > imageSpecs.maxSizeBytes) {
    return { isValid: false, reason: "size-max" };
  }

  const { width, height } = await loadImageMetadata(file);
  const originalRatioValue = width / height;
  const closestRatio = findClosestRatio(width, height, imageSpecs.allowedRatios);
  const aspectRatio = closestRatio ? buildRatioLabel(closestRatio) : null;
  const targetRatioValue = closestRatio ? buildRatioValue(closestRatio) : null;
  const coverCrop = targetRatioValue
    ? 1 - Math.min(originalRatioValue / targetRatioValue, targetRatioValue / originalRatioValue)
    : 0;
  const maxCoverCrop = Number.isFinite(imageSpecs.maxCoverCrop)
    ? imageSpecs.maxCoverCrop
    : 0;
  const objectFit = coverCrop > maxCoverCrop ? "contain" : "cover";

  if (width < imageSpecs.minResolution.width || height < imageSpecs.minResolution.height) {
    return { isValid: false, reason: "resolution-min" };
  }

  return { isValid: true, aspectRatio, objectFit };
};

/**
 * Validates a video file against format, size, duration, and resolution constraints.
 *
 * @param {File} file - Video file.
 * @returns {Promise<Object>} Validation result with optional aspect ratio and object fit.
 */
const validateVideoFile = async (file) => {
  if (!videoSpecs.allowedTypes.includes(file.type)) {
    return { isValid: false, reason: "format" };
  }

  if (file.size < videoSpecs.minSizeBytes) {
    return { isValid: false, reason: "size-min" };
  }

  if (file.size > videoSpecs.maxSizeBytes) {
    return { isValid: false, reason: "size-max" };
  }

  const { width, height, duration } = await loadVideoMetadata(file);
  const originalRatioValue = width / height;
  const closestRatio = findClosestRatio(width, height, videoSpecs.allowedRatios);
  const aspectRatio = closestRatio ? buildRatioLabel(closestRatio) : null;
  const targetRatioValue = closestRatio ? buildRatioValue(closestRatio) : null;
  const coverCrop = targetRatioValue
    ? 1 - Math.min(originalRatioValue / targetRatioValue, targetRatioValue / originalRatioValue)
    : 0;
  const maxCoverCrop = Number.isFinite(imageSpecs.maxCoverCrop)
    ? imageSpecs.maxCoverCrop
    : 0;
  const objectFit = coverCrop > maxCoverCrop ? "contain" : "cover";

  if (duration > videoSpecs.maxDurationSeconds) {
    return { isValid: false, reason: "duration-max" };
  }

  const minResolution = closestRatio
    ? videoSpecs.minResolutionByRatio.find(
        (entry) =>
          entry.ratio.width === closestRatio.width &&
          entry.ratio.height === closestRatio.height
      )?.minResolution ?? null
    : null;

  if (minResolution) {
    if (width < minResolution.width || height < minResolution.height) {
      return { isValid: false, reason: "resolution-min" };
    }
  }

  return { isValid: true, aspectRatio, objectFit };
};

/**
 * Validates a composer media file.
 *
 * @param {File} file - Browser File object.
 * @returns {Promise<Object>} Validation result with `isValid` and optional reason.
 */
export const validateMediaFile = async (file) => {
  if (!file) return { isValid: false, reason: "format" };

  if (file.type.startsWith("image/")) {
    return validateImageFile(file);
  }

  if (file.type.startsWith("video/")) {
    return validateVideoFile(file);
  }

  return { isValid: false, reason: "format" };
};

/**
 * Builds a localized validation message for a rejected media file.
 *
 * @param {File} file - Rejected file.
 * @param {string} reason - Validation failure reason.
 * @returns {string} Localized validation message.
 */
export const getMediaValidationMessage = (file, reason) => {
  const name = file?.name
    ? `“${file.name}”`
    : translateStatic("media.validation.defaultFileName", {}, "El archivo");
  const isVideo = file?.type?.startsWith("video/");
  const mediaLabel = isVideo
    ? translateStatic("media.validation.videoLabel", {}, "video")
    : translateStatic("media.validation.imageLabel", {}, "imagen");

  switch (reason) {
    case "format":
      return translateStatic("media.validation.format", { name, mediaLabel }, "{{name}} no es un {{mediaLabel}} permitido.");
    case "size-min":
      return translateStatic("media.validation.sizeMin", { name }, "{{name}} está por debajo del peso mínimo.");
    case "size-max":
      return translateStatic("media.validation.sizeMax", { name }, "{{name}} supera el peso máximo permitido.");
    case "ratio":
      return translateStatic("media.validation.ratio", { name }, "{{name}} no respeta las relaciones de aspecto permitidas.");
    case "resolution-min":
      return translateStatic("media.validation.resolutionMin", { name }, "{{name}} no alcanza la resolución mínima.");
    case "duration-max":
      return translateStatic("media.validation.durationMax", { name }, "{{name}} supera la duración máxima.");
    default:
      return translateStatic("media.validation.default", { name }, "{{name}} no cumple con los requisitos.");
  }
};
