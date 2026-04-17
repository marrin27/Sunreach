import { resolveMediaReturnPath } from "../../next/feedMediaRouteUtils";

describe("feedMediaRouteUtils", () => {
  it("prioriza nonMediaReturnTo cuando existe", () => {
    const result = resolveMediaReturnPath({
      nonMediaReturnTo: "/@radardeportivo/news/news-1",
      returnTo: "/@radardeportivo/news/news-1/photo/news-1-media-main",
      fallbackPath: "/news/news-1",
    });

    expect(result).toBe("/@radardeportivo/news/news-1");
  });

  it("usa returnTo cuando nonMediaReturnTo no es válido", () => {
    const result = resolveMediaReturnPath({
      nonMediaReturnTo: "javascript:alert(1)",
      returnTo: "/@radardeportivo/news/news-1",
      fallbackPath: "/news/news-1",
    });

    expect(result).toBe("/@radardeportivo/news/news-1");
  });

  it("usa fallbackPath cuando no hay rutas válidas", () => {
    const result = resolveMediaReturnPath({
      nonMediaReturnTo: "",
      returnTo: "",
      fallbackPath: "/news/news-1",
    });

    expect(result).toBe("/news/news-1");
  });
});
