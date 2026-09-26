import {
  normalizeMediaItem,
  normalizeMediaCollection,
  resolveMediaUrl,
  applyFeedEntityMediaContract,
} from "../normalizeMediaItem";

describe("resolveMediaUrl", () => {
  it("returns string candidates as-is", () => {
    expect(resolveMediaUrl("https://example.com/image.jpg")).toBe(
      "https://example.com/image.jpg"
    );
  });

  it("extracts url from object", () => {
    expect(resolveMediaUrl({ url: "https://example.com/img.jpg" })).toBe(
      "https://example.com/img.jpg"
    );
  });

  it("falls back to previewUrl then src", () => {
    expect(resolveMediaUrl({ previewUrl: "https://example.com/preview.jpg" })).toBe(
      "https://example.com/preview.jpg"
    );
    expect(resolveMediaUrl({ src: "https://example.com/src.jpg" })).toBe(
      "https://example.com/src.jpg"
    );
  });

  it("returns empty string for invalid input", () => {
    expect(resolveMediaUrl(null)).toBe("");
    expect(resolveMediaUrl(undefined)).toBe("");
    expect(resolveMediaUrl(123)).toBe("");
  });
});

describe("normalizeMediaItem", () => {
  it("returns null when no URL", () => {
    expect(normalizeMediaItem({ id: "1" })).toBeNull();
    expect(normalizeMediaItem("")).toBeNull();
  });

  it("normalizes string URL", () => {
    const result = normalizeMediaItem("https://example.com/image.jpg", {
      idFallback: "media-1",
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
    const result = normalizeMediaItem("https://example.com/video.mp4", {
      idFallback: "v1",
    });
    expect(result.type).toBe("video");
  });

  it("detects video type from MIME type", () => {
    const result = normalizeMediaItem({
      url: "https://example.com/media",
      type: "video/mp4",
    });
    expect(result.type).toBe("video");
  });

  it("preserves alt text from candidate", () => {
    const result = normalizeMediaItem({
      url: "https://example.com/img.jpg",
      alt: "Custom alt text",
    });
    expect(result.alt).toBe("Custom alt text");
  });

  it("uses custom defaultAlt", () => {
    const result = normalizeMediaItem("https://example.com/img.jpg", {
      defaultAlt: "Media content",
    });
    expect(result.alt).toBe("Media content");
  });
});

describe("normalizeMediaCollection", () => {
  it("handles single item", () => {
    const result = normalizeMediaCollection("https://example.com/img.jpg");
    expect(result).toHaveLength(1);
  });

  it("handles array of items", () => {
    const result = normalizeMediaCollection([
      "https://example.com/1.jpg",
      "https://example.com/2.jpg",
    ]);
    expect(result).toHaveLength(2);
  });

  it("filters out invalid items", () => {
    const result = normalizeMediaCollection([null, "https://example.com/1.jpg", ""]);
    expect(result).toHaveLength(1);
  });

  it("applies idFactory when provided", () => {
    const result = normalizeMediaCollection(
      ["https://example.com/1.jpg", "https://example.com/2.jpg"],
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
    expect(applyFeedEntityMediaContract(null)).toBeNull();
    expect(applyFeedEntityMediaContract("string")).toBe("string");
  });

  it("normalizes media into primary and attachments", () => {
    const entity = {
      id: "news-1",
      media: ["https://example.com/1.jpg", "https://example.com/2.jpg"],
    };
    const result = applyFeedEntityMediaContract(entity);
    expect(result.media).toBeTruthy();
    expect(result.attachments.media).toHaveLength(1);
  });

  it("handles entity with no media", () => {
    const entity = { id: "news-1" };
    const result = applyFeedEntityMediaContract(entity);
    expect(result.media).toBeNull();
    expect(result.attachments.media).toEqual([]);
  });

  it("recursively normalizes pages", () => {
    const entity = {
      id: "news-1",
      media: ["https://example.com/1.jpg"],
      pages: [
        {
          id: "page-1",
          media: ["https://example.com/page1.jpg"],
        },
      ],
    };
    const result = applyFeedEntityMediaContract(entity);
    expect(result.pages[0].media).toBeTruthy();
  });
});
