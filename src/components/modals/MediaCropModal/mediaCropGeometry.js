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

export function computeBaseContainSize(stageW, stageH, naturalW, naturalH) {
  const scale = Math.min(stageW / naturalW, stageH / naturalH);
  return {
    baseW: naturalW * scale,
    baseH: naturalH * scale,
  };
}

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

export function computeMinZoom({ frameW, frameH, baseW, baseH }) {
  return Math.max(frameW / baseW, frameH / baseH, 1);
}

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
