import {
  buildCropConfirmation,
  computeBaseContainSize,
  computeFramePx,
} from "./mediaCropGeometry";

describe("mediaCropGeometry", () => {
  it("calculates the centered frame for a specific proportion", () => {
    expect(computeFramePx(400, 300, 1)).toEqual({
      x: 50,
      y: 0,
      w: 300,
      h: 300,
    });
  });

  it("calculates the base image size with contain", () => {
    expect(computeBaseContainSize(400, 300, 1600, 900)).toEqual({
      baseW: 400,
      baseH: 225,
    });
  });

  it("builds the final crop in natural pixels", () => {
    const confirmation = buildCropConfirmation({
      aspectId: "square",
      aspectRatio: 1,
      stageW: 400,
      stageH: 300,
      frame: { x: 50, y: 0, w: 300, h: 300 },
      img: {
        naturalW: 1600,
        naturalH: 1200,
        baseW: 400,
        baseH: 300,
      },
      zoom: 1,
      minZoom: 1,
      pan: { x: 0, y: 0 },
    });

    expect(confirmation).toEqual({
      aspectId: "square",
      aspectRatio: 1,
      zoom: 1,
      pan: { x: 0, y: 0 },
      cropPx: {
        x: 200,
        y: 0,
        width: 1200,
        height: 1200,
      },
    });
  });
});
