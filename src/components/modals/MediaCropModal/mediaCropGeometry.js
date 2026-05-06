/**
 * Computes the largest crop frame that fits inside the stage for an aspect ratio.
 *
 * @param {number} stageW Stage width in CSS pixels.
 * @param {number} stageH Stage height in CSS pixels.
 * @param {number|null} ratio Desired width/height ratio, or null for freeform.
 * @returns {{x: number, y: number, w: number, h: number}} Centered frame rectangle.
 */
export function computeFramePx(stageW, stageH, ratio) {
  if (!ratio) return { x: 0, y: 0, w: stageW, h: stageH };

  const stageRatio = stageW / stageH;
  let w;
  let h;

  if (stageRatio > ratio) {
    h = stageH;
    w = h * ratio;
  } else {
    w = stageW;
    h = w / ratio;
  }

  return {
    x: (stageW - w) / 2,
    y: (stageH - h) / 2,
    w,
    h,
  };
}

/**
 * Calculates the image size when it is initially contained inside the crop stage.
 *
 * @param {number} stageW Stage width in CSS pixels.
 * @param {number} stageH Stage height in CSS pixels.
 * @param {number} naturalW Original image width in pixels.
 * @param {number} naturalH Original image height in pixels.
 * @returns {{baseW: number, baseH: number}} Contained image size before zoom.
 */
export function computeBaseContainSize(stageW, stageH, naturalW, naturalH) {
  const scale = Math.min(stageW / naturalW, stageH / naturalH);
  return {
    baseW: naturalW * scale,
    baseH: naturalH * scale,
  };
}

/**
 * Clamps pan offsets so the displayed image always covers the crop frame.
 *
 * @param {object} options
 * @param {{x: number, y: number}} options.pan Requested pan offset.
 * @param {{x: number, y: number, w: number, h: number}} options.frame Crop frame.
 * @param {number} options.stageW Stage width in CSS pixels.
 * @param {number} options.stageH Stage height in CSS pixels.
 * @param {number} options.baseW Contained image width before zoom.
 * @param {number} options.baseH Contained image height before zoom.
 * @param {number} options.zoom Current zoom factor.
 * @returns {{x: number, y: number}} Clamped pan offset.
 */
export function clampPan({ pan, frame, stageW, stageH, baseW, baseH, zoom }) {
  const dispW = baseW * zoom;
  const dispH = baseH * zoom;
  const stageCx = stageW / 2;
  const stageCy = stageH / 2;

  const minX = frame.x + frame.w - (stageCx + dispW / 2);
  const maxX = frame.x - (stageCx - dispW / 2);
  const minY = frame.y + frame.h - (stageCy + dispH / 2);
  const maxY = frame.y - (stageCy - dispH / 2);

  return {
    x: Math.min(Math.max(pan.x, minX), maxX),
    y: Math.min(Math.max(pan.y, minY), maxY),
  };
}

/**
 * Computes the minimum zoom required for the image to cover the crop frame.
 *
 * @param {object} options
 * @param {number} options.frameW Crop frame width.
 * @param {number} options.frameH Crop frame height.
 * @param {number} options.baseW Contained image width before zoom.
 * @param {number} options.baseH Contained image height before zoom.
 * @returns {number} Minimum zoom factor, never below 1.
 */
export function computeMinZoom({ frameW, frameH, baseW, baseH }) {
  return Math.max(frameW / baseW, frameH / baseH, 1);
}

/**
 * Converts visual crop state into original-image pixel coordinates.
 *
 * The modal stores pan/zoom in stage coordinates, but consumers need crop
 * pixels against the natural image so saved crops remain stable across viewport
 * sizes and display densities.
 *
 * @param {object|null} state Current crop state.
 * @returns {{aspectId: string, aspectRatio: number|null, zoom: number, pan: object, cropPx: object}|null}
 */
export function buildCropConfirmation(state) {
  if (!state) return null;

  const { frame, pan, zoom, stageW, stageH, img } = state;
  const dispW = img.baseW * zoom;
  const dispH = img.baseH * zoom;
  const stageCx = stageW / 2;
  const stageCy = stageH / 2;

  const imgLeft = stageCx - dispW / 2 + pan.x;
  const imgTop = stageCy - dispH / 2 + pan.y;
  const cropBaseX = (frame.x - imgLeft) / zoom;
  const cropBaseY = (frame.y - imgTop) / zoom;
  const cropBaseW = frame.w / zoom;
  const cropBaseH = frame.h / zoom;
  const scale = img.naturalW / img.baseW;

  return {
    aspectId: state.aspectId,
    aspectRatio: state.aspectRatio,
    zoom: state.zoom,
    pan: state.pan,
    cropPx: {
      x: Math.round(cropBaseX * scale),
      y: Math.round(cropBaseY * scale),
      width: Math.round(cropBaseW * scale),
      height: Math.round(cropBaseH * scale),
    },
  };
}
