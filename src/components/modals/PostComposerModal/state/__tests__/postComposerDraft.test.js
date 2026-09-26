import {
  createComposerEntry,
  createComposerDraft,
  resolveComposerMediaItems,
  resolveComposerLinkItems,
  buildComposerDraftFromPost,
  isOpinionPresetPost,
  resolveOpinionTypeFromPresetPost,
  resolvePollOptionsFromPresetPost,
} from "../postComposerDraft";

describe("createComposerEntry", () => {
  it("creates an empty composer entry with default values", () => {
    const entry = createComposerEntry();
    expect(entry).toEqual({
      contentValue: "",
      contentError: false,
      mediaItems: [],
      linkItems: [],
      isAddingLink: false,
      linkValue: "",
      attachmentError: false,
      topicValue: "",
      topicDraft: "",
      isEditingTopic: false,
    });
  });

  it("creates independent instances", () => {
    const entry1 = createComposerEntry();
    const entry2 = createComposerEntry();
    entry1.contentValue = "modified";
    expect(entry2.contentValue).toBe("");
  });
});

describe("createComposerDraft", () => {
  it("creates a full modal draft with pages and metadata", () => {
    const draft = createComposerDraft();
    expect(draft).toMatchObject({
      contentValue: "",
      pages: [],
      activePageIndex: null,
      isPublishing: false,
    });
  });
});

describe("resolveComposerMediaItems", () => {
  it("returns empty array when no media provided", () => {
    expect(resolveComposerMediaItems(null, [])).toEqual([]);
  });

  it("resolves primary media as string", () => {
    const result = resolveComposerMediaItems("https://example.com/image.jpg");
    expect(result).toHaveLength(1);
    expect(result[0]).toMatchObject({
      type: "image",
      previewUrl: "https://example.com/image.jpg",
    });
  });

  it("resolves primary media as object", () => {
    const result = resolveComposerMediaItems({
      url: "https://example.com/video.mp4",
      type: "video",
      alt: "Video",
    });
    expect(result).toHaveLength(1);
    expect(result[0]).toMatchObject({
      type: "video",
      previewUrl: "https://example.com/video.mp4",
      name: "Video",
    });
  });

  it("infers video type from type prefix", () => {
    const result = resolveComposerMediaItems({
      url: "https://example.com/vid.mp4",
      type: "video/mp4",
    });
    expect(result[0].type).toBe("video");
  });

  it("defaults to image type", () => {
    const result = resolveComposerMediaItems({
      url: "https://example.com/img.jpg",
    });
    expect(result[0].type).toBe("image");
  });

  it("resolves attachment media", () => {
    const result = resolveComposerMediaItems(null, [
      "https://example.com/att1.jpg",
      "https://example.com/att2.jpg",
    ]);
    expect(result).toHaveLength(2);
    expect(result[0].previewUrl).toBe("https://example.com/att1.jpg");
    expect(result[1].previewUrl).toBe("https://example.com/att2.jpg");
  });

  it("combines primary and attachment media", () => {
    const result = resolveComposerMediaItems("https://example.com/main.jpg", [
      "https://example.com/att.jpg",
    ]);
    expect(result).toHaveLength(2);
    expect(result[0].previewUrl).toBe("https://example.com/main.jpg");
    expect(result[1].previewUrl).toBe("https://example.com/att.jpg");
  });

  it("skips null media sources", () => {
    const result = resolveComposerMediaItems(null, [null, "https://example.com/valid.jpg"]);
    expect(result).toHaveLength(1);
  });

  it("skips sources without url", () => {
    const result = resolveComposerMediaItems({ alt: "no url" });
    expect(result).toEqual([]);
  });

  it("generates stable ids with prefix", () => {
    const result = resolveComposerMediaItems("https://example.com/img.jpg", []);
    expect(result[0].id).toBe("news-media-0");
  });

  it("uses custom prefix for ids", () => {
    const result = resolveComposerMediaItems("https://example.com/img.jpg", [], "custom");
    expect(result[0].id).toBe("custom-media-0");
  });

  it("preserves aspectRatio and objectFit", () => {
    const result = resolveComposerMediaItems({
      url: "https://example.com/img.jpg",
      aspectRatio: 16 / 9,
      objectFit: "cover",
      crop: { x: 0, y: 0, width: 100, height: 100 },
    });
    expect(result[0].aspectRatio).toBe(16 / 9);
    expect(result[0].objectFit).toBe("cover");
    expect(result[0].crop).toEqual({ x: 0, y: 0, width: 100, height: 100 });
  });

  it("generates name from alt or fallback", () => {
    const resultWithName = resolveComposerMediaItems({
      url: "https://example.com/img.jpg",
      alt: "My Image",
    });
    expect(resultWithName[0].name).toBe("My Image");

    const resultWithoutName = resolveComposerMediaItems("https://example.com/img.jpg");
    expect(resultWithoutName[0].name).toBe("principal-1");
  });
});

describe("resolveComposerLinkItems", () => {
  it("returns empty array for empty links", () => {
    expect(resolveComposerLinkItems([])).toEqual([]);
  });

  it("resolves string links", () => {
    const result = resolveComposerLinkItems(["https://example.com"]);
    expect(result).toHaveLength(1);
    expect(result[0]).toEqual({
      id: "news-link-0",
      url: "https://example.com",
    });
  });

  it("resolves object links", () => {
    const result = resolveComposerLinkItems([{ url: "https://example.com" }]);
    expect(result).toHaveLength(1);
    expect(result[0].url).toBe("https://example.com");
  });

  it("filters out null links", () => {
    const result = resolveComposerLinkItems([null, "https://example.com"]);
    expect(result).toHaveLength(1);
  });

  it("filters out links without url", () => {
    const result = resolveComposerLinkItems([{ title: "no url" }]);
    expect(result).toEqual([]);
  });

  it("generates stable ids with prefix", () => {
    const result = resolveComposerLinkItems(["https://example.com"], "custom");
    expect(result[0].id).toBe("custom-link-0");
  });
});

describe("buildComposerDraftFromPost", () => {
  it("returns empty draft for null news", () => {
    const result = buildComposerDraftFromPost(null);
    expect(result).toMatchObject({
      contentValue: "",
      pages: [],
      activePageIndex: null,
      isPublishing: false,
    });
  });

  it("builds draft from news entity", () => {
    const news = {
      id: "news-1",
      text: "News content",
      tone: "informativo",
      media: ["https://example.com/main.jpg"],
      attachments: {
        media: ["https://example.com/att.jpg"],
        links: ["https://link.com"],
      },
    };
    const result = buildComposerDraftFromPost(news);
    expect(result.contentValue).toBe("News content");
    expect(result.topicValue).toBe("informativo");
    expect(result.mediaItems).toHaveLength(2);
    expect(result.linkItems).toHaveLength(1);
  });

  it("builds pages from news pages", () => {
    const news = {
      id: "news-1",
      text: "Root",
      pages: [
        { id: "p1", text: "Page 1" },
        { id: "p2", text: "Page 2" },
      ],
    };
    const result = buildComposerDraftFromPost(news);
    expect(result.pages).toHaveLength(2);
    expect(result.pages[0].contentValue).toBe("Page 1");
    expect(result.pages[1].contentValue).toBe("Page 2");
  });

  it("uses context field when text is absent", () => {
    const news = { id: "news-1", context: "Opinion context" };
    const result = buildComposerDraftFromPost(news);
    expect(result.contentValue).toBe("Opinion context");
  });

  it("handles single media object", () => {
    const news = {
      id: "news-1",
      media: { url: "https://example.com/img.jpg" },
    };
    const result = buildComposerDraftFromPost(news);
    expect(result.mediaItems).toHaveLength(1);
  });
});

describe("isOpinionPresetPost", () => {
  it("returns false for null", () => {
    expect(isOpinionPresetPost(null)).toBe(false);
  });

  it("returns true when context is present", () => {
    expect(isOpinionPresetPost({ context: "Opinion" })).toBe(true);
  });

  it("returns true when type is opinion", () => {
    expect(isOpinionPresetPost({ type: "opinion" })).toBe(true);
  });

  it("returns true when type is OPINION (case insensitive)", () => {
    expect(isOpinionPresetPost({ type: "OPINION" })).toBe(true);
  });

  it("returns false for news type", () => {
    expect(isOpinionPresetPost({ type: "news" })).toBe(false);
  });

  it("returns false for empty object", () => {
    expect(isOpinionPresetPost({})).toBe(false);
  });
});

describe("resolveOpinionTypeFromPresetPost", () => {
  it("returns default for null", () => {
    expect(resolveOpinionTypeFromPresetPost(null)).toBe("default");
  });

  it("returns poll when poll options exist", () => {
    const preset = {
      poll: { options: [{ label: "A" }, { label: "B" }] },
    };
    expect(resolveOpinionTypeFromPresetPost(preset)).toBe("poll");
  });

  it("returns poll from format field", () => {
    expect(resolveOpinionTypeFromPresetPost({ format: "poll" })).toBe("poll");
  });

  it("returns ama from format field", () => {
    expect(resolveOpinionTypeFromPresetPost({ format: "ama" })).toBe("ama");
  });

  it("returns debate from format field", () => {
    expect(resolveOpinionTypeFromPresetPost({ format: "debate" })).toBe("debate");
  });

  it("returns default for unknown format", () => {
    expect(resolveOpinionTypeFromPresetPost({ format: "unknown" })).toBe("default");
  });

  it("returns default for empty object", () => {
    expect(resolveOpinionTypeFromPresetPost({})).toBe("default");
  });

  it("poll options take precedence over format", () => {
    const preset = {
      format: "ama",
      poll: { options: [{ label: "A" }] },
    };
    expect(resolveOpinionTypeFromPresetPost(preset)).toBe("poll");
  });
});

describe("resolvePollOptionsFromPresetPost", () => {
  it("returns two empty rows for null preset", () => {
    expect(resolvePollOptionsFromPresetPost(null)).toEqual(["", ""]);
  });

  it("returns two empty rows when no poll options", () => {
    expect(resolvePollOptionsFromPresetPost({})).toEqual(["", ""]);
  });

  it("extracts poll option labels", () => {
    const preset = {
      poll: {
        options: [{ label: "Option A" }, { label: "Option B" }],
      },
    };
    expect(resolvePollOptionsFromPresetPost(preset)).toEqual(["Option A", "Option B"]);
  });

  it("trims whitespace from labels", () => {
    const preset = {
      poll: {
        options: [{ label: "  Option A  " }],
      },
    };
    expect(resolvePollOptionsFromPresetPost(preset)).toEqual(["Option A"]);
  });

  it("filters out empty labels", () => {
    const preset = {
      poll: {
        options: [{ label: "Valid" }, { label: "" }, { label: "   " }],
      },
    };
    expect(resolvePollOptionsFromPresetPost(preset)).toEqual(["Valid"]);
  });

  it("filters out options without label", () => {
    const preset = {
      poll: {
        options: [{ id: "opt1" }, { label: "Valid" }],
      },
    };
    expect(resolvePollOptionsFromPresetPost(preset)).toEqual(["Valid"]);
  });

  it("returns two empty rows when all labels are empty", () => {
    const preset = {
      poll: {
        options: [{ label: "" }, { label: "   " }],
      },
    };
    expect(resolvePollOptionsFromPresetPost(preset)).toEqual(["", ""]);
  });
});
