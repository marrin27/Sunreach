import {
  buildScopedDetailBackPath,
  isEntityInsideScope,
  resolveScopeContext,
} from "../../next/scopedRouteUtils";

describe("scopedRouteUtils", () => {
  it("mantiene fallback de detail dentro del árbol scoped del feed para foros", () => {
    expect(
      buildScopedDetailBackPath(
        {
          scopeType: "forum",
          scopeSegment: "foro-tech",
        },
        "news",
        "news-22"
      )
    ).toBe("/foro-tech/news/news-22");
  });

  it("normaliza scope de foro con '+' a routeId estable", () => {
    const scopeContext = resolveScopeContext("alertas+urbanas+en+tiempo+real");

    expect(scopeContext).toMatchObject({
      scopeType: "forum",
      scopeSegment: "alertas+urbanas+en+tiempo+real",
    });

    expect(
      isEntityInsideScope(scopeContext, {
        forumId: "alertas+urbanas+en+tiempo+real",
      })
    ).toBe(true);
  });
});
