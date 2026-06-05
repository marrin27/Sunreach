import { resolveScopeContext } from "../scopedRouteUtils";

describe("scopedRouteUtils", () => {
  it("acepta handles registrados", () => {
    const scopeContext = resolveScopeContext("@radardeportivo");

    expect(scopeContext).toEqual({
      scopeType: "profile",
      scopeSegment: "@radardeportivo",
      handle: "@radardeportivo",
    });
  });

  it("acepta handles backend que aun no estan en fixtures", () => {
    expect(resolveScopeContext("@metropolitana24h")).toEqual({
      scopeType: "profile",
      scopeSegment: "@metropolitana24h",
      handle: "@metropolitana24h",
    });
  });
});
