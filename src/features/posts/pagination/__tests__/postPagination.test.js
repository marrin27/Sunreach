import {
  mergeUniquePageItems,
  normalizePageLimit,
  normalizePaginatedResponse,
} from "../postPagination";

describe("post pagination contracts", () => {
  it("normalizes backend page envelopes", () => {
    expect(
      normalizePaginatedResponse(
        {
          items: [{ id: "a" }],
          nextCursor: "cursor-2",
        },
        (item) => ({ ...item, adapted: true })
      )
    ).toEqual({
      items: [{ id: "a", adapted: true }],
      nextCursor: "cursor-2",
      hasMore: true,
    });
  });

  it("keeps explicit hasMore false even when items exist", () => {
    expect(
      normalizePaginatedResponse({
        items: [{ id: "a" }],
        hasMore: false,
      })
    ).toMatchObject({
      hasMore: false,
      nextCursor: null,
    });
  });

  it("merges pages without duplicating existing ids", () => {
    expect(
      mergeUniquePageItems([{ id: "1" }, { id: "2" }], [{ id: "2" }, { id: "3" }])
    ).toEqual([{ id: "1" }, { id: "2" }, { id: "3" }]);
  });

  it("normalizes invalid limits to the provided fallback", () => {
    expect(normalizePageLimit("nope", 12)).toBe(12);
    expect(normalizePageLimit(5.8, 12)).toBe(5);
  });
});
