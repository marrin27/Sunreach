import { resolveMediaReturnPath } from "../../next/feedMediaRouteUtils";

describe("feedMediaRouteUtils", () => {
  it("prioriza nonMediaReturnTo cuando existe", () => {
    const result = resolveMediaReturnPath({
      nonMediaReturnTo: "/@radardeportivo/news/news-1",
      fallbackPath: "/news/news-1",
    });

    expect(result).toBe("/@radardeportivo/news/news-1");
  });

  it("usa fallbackPath cuando nonMediaReturnTo no es válido", () => {
    const result = resolveMediaReturnPath({
      nonMediaReturnTo: "javascript:alert(1)",
      fallbackPath: "/news/news-1",
    });

    expect(result).toBe("/news/news-1");
  });

  it("usa fallbackPath cuando no hay rutas válidas", () => {
    const result = resolveMediaReturnPath({
      nonMediaReturnTo: "",
      fallbackPath: "/news/news-1",
    });

    expect(result).toBe("/news/news-1");
  });
});
