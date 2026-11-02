import {
  normalizeMediaItem,
  normalizeMediaCollection,
  resolveMediaUrl,
  applyPostEntityMediaContract,
} from "../normalizeMediaItem";

describe("resolveMediaUrl", () => {
  it("extracts url from object with url field", () => {
    expect(resolveMediaUrl({ url: "https://example.com/img.jpg" })).toBe(
      "https://example.com/img.jpg"
    );
  });

  it("throws for non-object input", () => {
    expect(() => resolveMediaUrl("https://example.com/image.jpg")).toThrow(
      "Media candidate must be an object with a `url` field"
    );
    expect(() => resolveMediaUrl(null)).toThrow(
      "Media candidate must be an object with a `url` field"
    );
    expect(() => resolveMediaUrl(undefined)).toThrow(
      "Media candidate must be an object with a `url` field"
    );
    expect(() => resolveMediaUrl(123)).toThrow(
      "Media candidate must be an object with a `url` field"
    );
  });

  it("throws for object without url field", () => {
    expect(() => resolveMediaUrl({})).toThrow(
      "Media candidate must have a non-empty string `url` field"
    );
    expect(() => resolveMediaUrl({ previewUrl: "https://example.com/preview.jpg" })).toThrow(
      "Media candidate must have a non-empty string `url` field"
    );
    expect(() => resolveMediaUrl({ src: "https://example.com/src.jpg" })).toThrow(
      "Media candidate must have a non-empty string `url` field"
    );
  });
});

describe("normalizeMediaItem", () => {
  it("throws when URL is empty", () => {
    expect(() => normalizeMediaItem({ id: "1", url: "" })).toThrow(
      "Media candidate must have a non-empty string `url` field"
    );
  });

  it("throws when no id provided", () => {
    expect(() => normalizeMediaItem({ url: "https://example.com/image.jpg" })).toThrow(
      "Media candidate must have an `id` field"
    );
    expect(() => normalizeMediaItem("")).toThrow(
      "Media candidate must be an object"
    );
  });

  it("normalizes object with url and id", () => {
    const result = normalizeMediaItem({
      id: "media-1",
      url: "https://example.com/image.jpg",
    });
    expect(result).toEqual({
      id: "media-1",
      url: "https://example.com/image.jpg",
      alt: "Contenido adjunto",
      type: "image",
      poster: null,
      aspectRatio: null,
      objectFit: null,
    });
  });

  it("detects video type from extension", () => {
    const result = normalizeMediaItem({
      id: "v1",
      url: "https://example.com/video.mp4",
    });
    expect(result.type).toBe("video");
  });

  it("detects video type from MIME type", () => {
    const result = normalizeMediaItem({
      id: "m1",
      url: "https://example.com/media",
      type: "video/mp4",
    });
    expect(result.type).toBe("video");
  });

  it("preserves alt text from candidate", () => {
    const result = normalizeMediaItem({
      id: "m1",
      url: "https://example.com/img.jpg",
      alt: "Custom alt text",
    });
    expect(result.alt).toBe("Custom alt text");
  });

  it("uses custom defaultAlt", () => {
    const result = normalizeMediaItem(
      { id: "m1", url: "https://example.com/img.jpg" },
      { defaultAlt: "Media content" }
    );
    expect(result.alt).toBe("Media content");
  });
});

describe("normalizeMediaCollection", () => {
  it("handles single item with id and url", () => {
    const result = normalizeMediaCollection({ id: "1", url: "https://example.com/img.jpg" });
    expect(result).toHaveLength(1);
  });

  it("handles array of items with id and url", () => {
    const result = normalizeMediaCollection([
      { id: "1", url: "https://example.com/1.jpg" },
      { id: "2", url: "https://example.com/2.jpg" },
    ]);
    expect(result).toHaveLength(2);
  });

  it("throws on invalid items (strict mode)", () => {
    expect(() =>
      normalizeMediaCollection([
        null,
        { id: "1", url: "https://example.com/1.jpg" },
        { id: "2", url: "" },
      ])
    ).toThrow();
  });

  it("applies idFactory when provided", () => {
    const result = normalizeMediaCollection(
      [
        { id: "1", url: "https://example.com/1.jpg" },
        { id: "2", url: "https://example.com/2.jpg" },
      ],
      { idFactory: (_, i) => `media-${i}` }
    );
    expect(result[0].id).toBe("media-0");
    expect(result[1].id).toBe("media-1");
  });

  it("returns empty array for null/empty input", () => {
    expect(normalizeMediaCollection(null)).toEqual([]);
    expect(normalizeMediaCollection([])).toEqual([]);
  });
});

describe("applyPostEntityMediaContract", () => {
  it("returns entity as-is for invalid input", () => {
    expect(applyPostEntityMediaContract(null)).toBeNull();
    expect(applyPostEntityMediaContract("string")).toBe("string");
  });

  it("normalizes media into primary and attachments", () => {
    const entity = {
      id: "news-1",
      media: [
        { id: "1", url: "https://example.com/1.jpg" },
        { id: "2", url: "https://example.com/2.jpg" },
      ],
    };
    const result = applyPostEntityMediaContract(entity);
    expect(result.media).toBeTruthy();
    expect(result.attachments.media).toHaveLength(1);
  });

  it("handles entity with no media", () => {
    const entity = { id: "news-1" };
    const result = applyPostEntityMediaContract(entity);
    expect(result.media).toBeNull();
    expect(result.attachments.media).toEqual([]);
  });

  it("preserves primary metadata and removes only an attachment with the same identity", () => {
    const primaryMedia = {
      _id: "shared-media",
      type: "video",
      url: "https://example.com/shared.mp4",
      alt: "Primary video",
    };
    const result = applyPostEntityMediaContract({
      id: "news-1",
      media: primaryMedia,
      attachments: {
        media: [
          { ...primaryMedia },
          {
            _id: "different-media",
            type: "image",
            url: primaryMedia.url,
            alt: "Separate attachment",
          },
        ],
      },
    });

    expect(result.media).toMatchObject({
      url: primaryMedia.url,
      type: "video",
      alt: "Primary video",
    });
    expect(result.attachments.media).toHaveLength(1);
    expect(result.attachments.media[0].id).toBe("news-1-attachment-1");
    expect(result.attachments.media[0]).toMatchObject({
      url: primaryMedia.url,
      type: "image",
      alt: "Separate attachment",
    });
  });

  it("uses object identity to remove a repeated attachment without an id", () => {
    const primaryMedia = { url: "https://example.com/image.jpg" };
    const result = applyPostEntityMediaContract({
      id: "news-1",
      media: primaryMedia,
      attachments: { media: [primaryMedia] },
    });

    expect(result.attachments.media).toEqual([]);
  });

  it("recursively normalizes pages", () => {
    const entity = {
      id: "news-1",
      media: [{ id: "1", url: "https://example.com/1.jpg" }],
      pages: [
        {
          id: "page-1",
          media: [{ id: "page1", url: "https://example.com/page1.jpg" }],
        },
      ],
    };
    const result = applyPostEntityMediaContract(entity);
    expect(result.pages[0].media).toBeTruthy();
  });
});