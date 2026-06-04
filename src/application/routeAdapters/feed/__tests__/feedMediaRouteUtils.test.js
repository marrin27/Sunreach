import { resolveMediaReturnPath } from "../feedMediaRouteUtils";

describe("feedMediaRouteUtils", () => {
  it("prioriza nonMediaReturnTo cuando existe", () => {
    const result = resolveMediaReturnPath({
      nonMediaReturnTo: "/u/radardeportivo/news/news-1",
      fallbackPath: "/u/radardeportivo/news/news-1",
    });

    expect(result).toBe("/u/radardeportivo/news/news-1");
  });

  it("usa fallbackPath cuando nonMediaReturnTo no es válido", () => {
    const result = resolveMediaReturnPath({
      nonMediaReturnTo: "javascript:alert(1)",
      fallbackPath: "/u/radardeportivo/news/news-1",
    });

    expect(result).toBe("/u/radardeportivo/news/news-1");
  });

  it("usa fallbackPath cuando no hay rutas válidas", () => {
    const result = resolveMediaReturnPath({
      nonMediaReturnTo: "",
      fallbackPath: "/u/radardeportivo/news/news-1",
    });

    expect(result).toBe("/u/radardeportivo/news/news-1");
  });
});
