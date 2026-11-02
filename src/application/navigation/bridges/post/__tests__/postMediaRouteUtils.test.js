import { resolveMediaSelection } from "../postMediaRouteUtils";

jest.mock("../media/mediaNormalizers", () => ({
  buildAggregatedViewerMediaItems: (entity) =>
    (entity?.media ?? []).map((item, index) => ({ ...item, origin: "news", localIndex: index })),
  normalizeMediaCollection: (media) => media ?? [],
}));

describe("resolveMediaSelection", () => {
  it("Selects the active index when mediaId exists in the news entity.", () => {
    const entity = { id: "news-1", media: [{ id: "m1" }, { id: "m2" }] };

    const result = resolveMediaSelection({ entityType: "news", entity, mediaId: "m2" });

    expect(result.activeIndex).toBe(1);
    expect(result.mediaItems).toHaveLength(2);
  });

  it("resolves card-generated media IDs when route media IDs differ", () => {
    const entity = { id: "news-1", media: [{ id: "source-id-1" }, { id: "source-id-2" }] };

    const result = resolveMediaSelection({
      entityType: "news",
      entity,
      mediaId: "news-1-media-1",
    });

    expect(result.activeIndex).toBe(1);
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

  it("Resolves numeric mediaId as 1-based index", () => {
    const entity = { id: "news-1", media: [{ id: "m1" }, { id: "m2" }, { id: "m3" }] };

    const result1 = resolveMediaSelection({ entityType: "news", entity, mediaId: "1" });
    expect(result1.activeIndex).toBe(0);
    expect(result1.mediaItems).toHaveLength(3);

    const result2 = resolveMediaSelection({ entityType: "news", entity, mediaId: "3" });
    expect(result2.activeIndex).toBe(2);

    const result4 = resolveMediaSelection({ entityType: "news", entity, mediaId: "4" });
    expect(result4.activeIndex).toBe(-1);

    const result0 = resolveMediaSelection({ entityType: "news", entity, mediaId: "0" });
    expect(result0.activeIndex).toBe(-1);
  });

  it("Resolves numeric mediaId as number type", () => {
    const entity = { id: "news-1", media: [{ id: "m1" }, { id: "m2" }] };

    const result = resolveMediaSelection({ entityType: "news", entity, mediaId: 2 });

    expect(result.activeIndex).toBe(1);
  });

  it("Returns an empty list with no mediaId", () => {
    const result = resolveMediaSelection({ entityType: "news", entity: { id: "news-1" }, mediaId: null });

    expect(result).toEqual({ mediaItems: [], activeIndex: -1 });
  });
});
