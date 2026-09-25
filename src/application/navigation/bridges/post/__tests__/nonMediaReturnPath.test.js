import { sanitizeNonMediaReturnPath } from "../nonMediaReturnPath";

describe("sanitizeNonMediaReturnPath", () => {
  it("converts unified media routes to unified detail routes", () => {
    const result = sanitizeNonMediaReturnPath({
      candidatePath: "/u/radardeportivo/news/news-2/photo/news-2-media-main",
      fallbackPath: "/u/radardeportivo/news/news-2",
      entityType: "news",
      entityId: "news-2",
    });

    expect(result).toBe("/u/radardeportivo/news/news-2");
  });

  it("cleans media/returnTo/nonMediaReturnTo query params when the route is already a detail route", () => {
    const result = sanitizeNonMediaReturnPath({
      candidatePath:
        "/u/radardeportivo/news/news-2?media=news-2-media-main&returnTo=%2Ffoo&nonMediaReturnTo=%2Fbar&tab=latest",
      fallbackPath: "/u/radardeportivo/news/news-2",
    });

    expect(result).toBe("/u/radardeportivo/news/news-2?tab=latest");
  });

  it("uses fallbackPath when candidatePath is unsafe", () => {
    const result = sanitizeNonMediaReturnPath({
      candidatePath: "javascript:alert(1)",
      fallbackPath: "/u/radardeportivo/news/news-2",
    });

    expect(result).toBe("/u/radardeportivo/news/news-2");
  });
});