/**
 * English locale namespace for `media`.
 *
 * @type {Record<string, unknown>}
 */
const media = {
  openVideoLabel: "Open video",
  viewerLabel: "Post media viewer",
  mediaViewerLabel: "Post media viewer",
  openEnlargedLabel: "Open enlarged image",
  openImageLabel: "Open enlarged image",
  previousContent: "Previous content",
  nextContent: "Next content",
  detailCommentsAria: "Post detail and comments",
  videoProgressBar: "Video progress bar",
  noGraphicContent: "No graphic content available.",
  resetCropLabel: "Reset crop",
  zoomLabel: "Image zoom",
  discardChangesLabel: "Discard adjustments",
  settingsLabel: "Settings",
  volumeControlLabel: "Volume control",
  videoSettingsUnavailableLabel: "Video settings (unavailable)",
  errors: {
    readImage: "Could not read image",
    readVideo: "Could not read video",
  },
  validation: {
    defaultFileName: "The file",
    imageLabel: "image",
    videoLabel: "video",
    format: "{{name}} is not an allowed {{mediaLabel}}.",
    sizeMin: "{{name}} is below the minimum weight.",
    sizeMax: "{{name}} exceeds the maximum allowed weight.",
    ratio: "{{name}} does not respect allowed aspect ratios.",
    resolutionMin: "{{name}} does not reach the minimum resolution.",
    durationMax: "{{name}} exceeds the maximum duration.",
    default: "{{name}} does not meet the requirements.",
  },
};

export default media;
