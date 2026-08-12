import { resolveMediaSelection } from "../feedMediaRouteUtils";

jest.mock("@/components/feeds/detailPanel/utils/inlineMediaViewer", () => ({
  buildAggregatedViewerMediaItems: (entity) =>
    (entity?.media ?? []).map((item, index) => ({ ...item, origin: "news", localIndex: index })),
}));

jest.mock("@/components/feeds/shared/media/normalizeMediaItem", () => ({
  normalizeMediaCollection: (media) => media ?? [],
}));

describe("resolveMediaSelection", () => {
  it("Selects the active index when mediaId exists in the news entity.", () => {
    const entity = { id: "news-1", media: [{ id: "m1" }, { id: "m2" }] };

    const result = resolveMediaSelection({ entityType: "news", entity, mediaId: "m2" });

    expect(result.activeIndex).toBe(1);
    expect(result.mediaItems).toHaveLength(2);
  });

  it("Also works for opinion type entities.", () => {
    const entity = { id: "op-1", media: [{ id: "m1" }] };

    const result = resolveMediaSelection({ entityType: "opinion", entity, mediaId: "m1" });

    expect(result.activeIndex).toBe(0);
  });

  it("Returns activeIndex -1 when mediaId is not present among the items", () => {
    const entity = { id: "news-1", media: [{ id: "m1" }] };

    const result = resolveMediaSelection({ entityType: "news", entity, mediaId: "does-not-exist" });

    expect(result.activeIndex).toBe(-1);
  });

  it("Returns an empty list with no mediaId", () => {
    const result = resolveMediaSelection({ entityType: "news", entity: { id: "news-1" }, mediaId: null });

    expect(result).toEqual({ mediaItems: [], activeIndex: -1 });
  });
});