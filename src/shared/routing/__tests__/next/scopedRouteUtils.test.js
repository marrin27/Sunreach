import { buildScopedDetailBackPath } from "../../next/scopedRouteUtils";

describe("scopedRouteUtils", () => {
  it("mantiene fallback de detail dentro del árbol scoped del feed para foros", () => {
    expect(
      buildScopedDetailBackPath(
        {
          scopeType: "forum",
          scopeSegment: "foro+tech",
        },
        "news",
        "news-22"
      )
    ).toBe("/foro+tech/news/news-22");
  });
});
