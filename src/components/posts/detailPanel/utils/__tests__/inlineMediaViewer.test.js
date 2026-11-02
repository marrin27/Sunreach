import {
  buildInlineMediaItems,
  buildAggregatedViewerMediaItems,
  resolveViewerMediaIndex,
} from "../inlineMediaViewer";

describe("buildInlineMediaItems", () => {
  it("returns empty array for null entry", () => {
    expect(buildInlineMediaItems(null)).toEqual([]);
  });

  it("returns empty array for entry without media", () => {
    expect(buildInlineMediaItems({ id: "entry-1" })).toEqual([]);
  });

  it("builds items from primary media string", () => {
    const result = buildInlineMediaItems({
      id: "entry-1",
      media: "https://example.com/image.jpg",
    });
    expect(result).toHaveLength(1);
    expect(result[0]).toMatchObject({
      url: "https://example.com/image.jpg",
      origin: "news",
      localIndex: 0,
    });
  });

  it("builds items from primary media object", () => {
    const result = buildInlineMediaItems({
      id: "entry-1",
      media: { url: "https://example.com/img.jpg", alt: "Image" },
    });
    expect(result).toHaveLength(1);
    expect(result[0].alt).toBe("Image");
  });

  it("uses the supplied primary media id", () => {
    const result = buildInlineMediaItems({
      id: "entry-1",
      media: { id: "media-1", url: "https://example.com/img.jpg" },
    });

    expect(result[0].id).toBe("media-1");
  });

  it("builds items from attachments media", () => {
    const result = buildInlineMediaItems({
      id: "entry-1",
      attachments: {
        media: ["https://example.com/att1.jpg", "https://example.com/att2.jpg"],
      },
    });
    expect(result).toHaveLength(2);
    expect(result[0].localIndex).toBe(0);
    expect(result[1].localIndex).toBe(1);
  });

  it("combines primary and attachment media", () => {
    const result = buildInlineMediaItems({
      id: "entry-1",
      media: "https://example.com/main.jpg",
      attachments: {
        media: ["https://example.com/att.jpg"],
      },
    });
    expect(result).toHaveLength(2);
    expect(result[0].url).toBe("https://example.com/main.jpg");
    expect(result[1].url).toBe("https://example.com/att.jpg");
  });

  it("marks items as page origin when isPage is true", () => {
    const result = buildInlineMediaItems(
      {
        id: "page-1",
        isPage: true,
        media: "https://example.com/img.jpg",
      },
      2
    );
    expect(result[0].origin).toBe("page");
    expect(result[0].pageId).toBe("page-1");
    expect(result[0].pageIndex).toBe(2);
  });

  it("marks items as news origin by default", () => {
    const result = buildInlineMediaItems({
      id: "entry-1",
      media: "https://example.com/img.jpg",
    });
    expect(result[0].origin).toBe("news");
    expect(result[0].pageId).toBeNull();
    expect(result[0].pageIndex).toBeNull();
  });

  it("uses entryIndex in id when entry has no id", () => {
    const result = buildInlineMediaItems(
      { media: "https://example.com/img.jpg" },
      3
    );
    expect(result[0].id).toContain("page-3");
  });

  it("uses mediaAlt as default alt text", () => {
    const result = buildInlineMediaItems({
      id: "entry-1",
      media: "https://example.com/img.jpg",
      mediaAlt: "Custom alt",
    });
    expect(result[0].alt).toBe("Custom alt");
  });
});

describe("buildAggregatedViewerMediaItems", () => {
  it("returns empty array for null news", () => {
    expect(buildAggregatedViewerMediaItems(null)).toEqual([]);
  });

  it("returns root items when no pages", () => {
    const result = buildAggregatedViewerMediaItems({
      id: "news-1",
      media: "https://example.com/main.jpg",
    });
    expect(result).toHaveLength(1);
    expect(result[0].origin).toBe("news");
  });

  it("aggregates root and page media", () => {
    const result = buildAggregatedViewerMediaItems({
      id: "news-1",
      media: "https://example.com/main.jpg",
      pages: [
        {
          id: "page-1",
          media: "https://example.com/page1.jpg",
        },
        {
          id: "page-2",
          media: "https://example.com/page2.jpg",
        },
      ],
    });
    expect(result).toHaveLength(3);
    expect(result[0].origin).toBe("news");
    expect(result[1].origin).toBe("page");
    expect(result[2].origin).toBe("page");
  });

  it("marks page items with correct pageId and pageIndex", () => {
    const result = buildAggregatedViewerMediaItems({
      id: "news-1",
      pages: [
        { id: "page-1", media: "https://example.com/p1.jpg" },
        { id: "page-2", media: "https://example.com/p2.jpg" },
      ],
    });
    expect(result[0].pageId).toBe("page-1");
    expect(result[0].pageIndex).toBe(0);
    expect(result[1].pageId).toBe("page-2");
    expect(result[1].pageIndex).toBe(1);
  });

  it("handles pages without media", () => {
    const result = buildAggregatedViewerMediaItems({
      id: "news-1",
      media: "https://example.com/main.jpg",
      pages: [{ id: "page-1" }],
    });
    expect(result).toHaveLength(1);
  });
});

describe("resolveViewerMediaIndex", () => {
  const viewerMediaItems = [
    { id: "media-1", url: "https://example.com/1.jpg", origin: "news", localIndex: 0 },
    { id: "media-2", url: "https://example.com/2.jpg", origin: "news", localIndex: 1 },
    {
      id: "media-3",
      url: "https://example.com/3.jpg",
      origin: "page",
      pageId: "page-1",
      pageIndex: 0,
      localIndex: 0,
    },
  ];

  it("returns -1 for empty viewer items", () => {
    const result = resolveViewerMediaIndex({
      viewerMediaItems: [],
      payload: { mediaIndex: 0 },
    });
    expect(result).toBe(-1);
  });

  it("returns -1 for null viewer items", () => {
    const result = resolveViewerMediaIndex({
      viewerMediaItems: null,
      payload: { mediaIndex: 0 },
    });
    expect(result).toBe(-1);
  });

  it("resolves by explicit mediaIndex", () => {
    const result = resolveViewerMediaIndex({
      viewerMediaItems,
      payload: { mediaIndex: 1 },
    });
    expect(result).toBe(1);
  });

  it("resolves by id", () => {
    const result = resolveViewerMediaIndex({
      viewerMediaItems,
      payload: { id: "media-2" },
    });
    expect(result).toBe(1);
  });

  it("resolves by url", () => {
    const result = resolveViewerMediaIndex({
      viewerMediaItems,
      payload: { url: "https://example.com/1.jpg" },
    });
    expect(result).toBe(0);
  });

  it("resolves by origin and localIndex for news", () => {
    const result = resolveViewerMediaIndex({
      viewerMediaItems,
      payload: { origin: "news", localIndex: 1 },
    });
    expect(result).toBe(1);
  });

  it("resolves by origin, pageId, and localIndex for pages", () => {
    const result = resolveViewerMediaIndex({
      viewerMediaItems,
      payload: { origin: "page", pageId: "page-1", localIndex: 0 },
    });
    expect(result).toBe(2);
  });

  it("resolves by origin, pageIndex, and localIndex for pages", () => {
    const result = resolveViewerMediaIndex({
      viewerMediaItems,
      payload: { origin: "page", pageIndex: 0, localIndex: 0 },
    });
    expect(result).toBe(2);
  });

  it("falls back to first entry media item", () => {
    const result = resolveViewerMediaIndex({
      viewerMediaItems,
      payload: {},
      entryMediaItems: [{ id: "media-2" }],
    });
    expect(result).toBe(1);
  });

  it("returns 0 when no match found", () => {
    const result = resolveViewerMediaIndex({
      viewerMediaItems,
      payload: { id: "nonexistent" },
    });
    expect(result).toBe(0);
  });

  it("returns 0 when index is out of bounds", () => {
    const result = resolveViewerMediaIndex({
      viewerMediaItems,
      payload: { mediaIndex: 10 },
    });
    expect(result).toBe(0);
  });

  it("returns 0 when index is negative", () => {
    const result = resolveViewerMediaIndex({
      viewerMediaItems,
      payload: { mediaIndex: -1 },
    });
    expect(result).toBe(0);
  });
});
