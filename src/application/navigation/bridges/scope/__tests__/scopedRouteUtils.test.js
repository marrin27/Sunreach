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

  it("keeps the detail fallback inside the post's scoped tree for forums", () => {
    expect(
      buildScopedDetailBackPath(
        { scopeType: "forum", scopeSegment: "forum-tech" },
        "news",
        "news-22"
      )
    ).toBe("/f/forum-tech/news/news-22");
  });

  it("normalizes a '+'-separated forum scope into a hyphenated routeId", () => {
    const scopeContext = resolveScopeContext("real-time+urban+alerts", "forum");

    expect(scopeContext).toMatchObject({
      scopeType: "forum",
      scopeSegment: "real-time-urban-alerts",
    });

    expect(
      isEntityInsideScope(scopeContext, { forumId: "real-time+urban+alerts" })
    ).toBe(true);
  });
});