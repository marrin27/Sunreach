import {
  buildScopedDetailBackPath,
  isEntityInsideScope,
  resolveScopeContext,
} from "../scopedRouteUtils";

describe("scopedRouteUtils", () => {
  it("accepts registered handles", () => {
    const scopeContext = resolveScopeContext("@radardeportivo");

    expect(scopeContext).toEqual({
      scopeType: "profile",
      scopeSegment: "@radardeportivo",
      handle: "@radardeportivo",
    });
  });

  it("accepts backend handles not yet present in fixtures", () => {
    expect(resolveScopeContext("@metropolitana24h")).toEqual({
      scopeType: "profile",
      scopeSegment: "@metropolitana24h",
      handle: "@metropolitana24h",
    });
  });

  it("keeps the detail fallback inside the feed's scoped tree for forums", () => {
    expect(
      buildScopedDetailBackPath(
        { scopeType: "forum", scopeSegment: "forum-tech" },
        "news",
        "news-22"
      )
    ).toBe("/f/forum-tech/news/news-22");
  });

  it("normalizes a '+'-separated forum scope into a stable routeId", () => {
    const scopeContext = resolveScopeContext("alertas+urbanas+en+tiempo+real", "forum");

    expect(scopeContext).toMatchObject({
      scopeType: "forum",
      scopeSegment: "alertas+urbanas+en+tiempo+real",
    });

    expect(
      isEntityInsideScope(scopeContext, { forumId: "alertas+urbanas+en+tiempo+real" })
    ).toBe(true);
  });
});