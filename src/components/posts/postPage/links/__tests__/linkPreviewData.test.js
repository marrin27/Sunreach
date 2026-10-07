import { getLinkPreviewData } from "../linkPreviewData";

describe("getLinkPreviewData", () => {
  it("returns null for null/empty input", () => {
    expect(getLinkPreviewData(null)).toBeNull();
    expect(getLinkPreviewData("")).toBeNull();
    expect(getLinkPreviewData({})).toBeNull();
  });

  it("normalizes string URL", () => {
    const result = getLinkPreviewData("https://example.com/article");
    expect(result.url).toBe("https://example.com/article");
    expect(result.title).toBe("example.com");
    expect(result.siteName).toBe("example.com");
  });

  it("strips www from hostname", () => {
    const result = getLinkPreviewData("https://www.example.com/path");
    expect(result.title).toBe("example.com");
  });

  it("uses title from object when provided", () => {
    const result = getLinkPreviewData({
      url: "https://example.com/article",
      title: "Custom Title",
    });
    expect(result.title).toBe("Custom Title");
  });

  it("falls back to label then headline for title", () => {
    const result1 = getLinkPreviewData({
      url: "https://example.com",
      label: "Label Title",
    });
    expect(result1.title).toBe("Label Title");

    const result2 = getLinkPreviewData({
      url: "https://example.com",
      headline: "Headline Title",
    });
    expect(result2.title).toBe("Headline Title");
  });

  it("extracts description and summary", () => {
    const result1 = getLinkPreviewData({
      url: "https://example.com",
      description: "A description",
    });
    expect(result1.description).toBe("A description");

    const result2 = getLinkPreviewData({
      url: "https://example.com",
      summary: "A summary",
    });
    expect(result2.description).toBe("A summary");
  });

  it("extracts image and thumbnail", () => {
    const result1 = getLinkPreviewData({
      url: "https://example.com",
      image: "https://example.com/img.jpg",
    });
    expect(result1.image).toBe("https://example.com/img.jpg");

    const result2 = getLinkPreviewData({
      url: "https://example.com",
      thumbnail: "https://example.com/thumb.jpg",
    });
    expect(result2.image).toBe("https://example.com/thumb.jpg");
  });

  it("extracts imageAlt and alt", () => {
    const result = getLinkPreviewData({
      url: "https://example.com",
      imageAlt: "Image description",
    });
    expect(result.imageAlt).toBe("Image description");
  });

  it("extracts siteName and source", () => {
    const result1 = getLinkPreviewData({
      url: "https://example.com",
      siteName: "My Site",
    });
    expect(result1.siteName).toBe("My Site");

    const result2 = getLinkPreviewData({
      url: "https://example.com",
      source: "Source Name",
    });
    expect(result2.siteName).toBe("Source Name");
  });
});
