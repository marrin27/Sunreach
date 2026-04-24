import {
  buildViewStateScopeValue,
  resolveViewStateScopeInitials,
} from "../viewStateScope.helpers.js";

describe("resolveViewStateScopeInitials", () => {
  it("prioritizes scoped values over fallback initials when they exist", () => {
    const result = resolveViewStateScopeInitials(
      {
        initialActiveTab: "mis-foros",
        initialActiveForumId: "alertas",
      },
      {
        initialActiveTab: "inicio",
        initialActiveForumId: null,
        initialSelectedNewsId: null,
      }
    );

    expect(result).toEqual({
      initialActiveTab: "mis-foros",
      initialActiveForumId: "alertas",
      initialSelectedNewsId: null,
    });
  });

  it("keeps fallback initials when scope has undefined values", () => {
    const result = resolveViewStateScopeInitials(
      {
        initialActiveTab: undefined,
      },
      {
        initialActiveTab: "inicio",
      }
    );

    expect(result.initialActiveTab).toBe("inicio");
  });
});


describe("buildViewStateScopeValue", () => {
  it("derives initialScrollTop from memory.scrollTop when initialScrollTop is not explicitly provided", () => {
    const result = buildViewStateScopeValue({
      routeKey: "explore:para-ti",
      memory: { scrollTop: 245, activeTab: "para-ti" },
      onRememberState: jest.fn(),
    });

    expect(result.initialScrollTop).toBe(245);
    expect(result.activeTab).toBe("para-ti");
  });

  it("keeps explicit initialScrollTop over memory values", () => {
    const result = buildViewStateScopeValue({
      routeKey: "history",
      memory: { scrollTop: 245 },
      initialScrollTop: 10,
      onRememberState: jest.fn(),
    });

    expect(result.initialScrollTop).toBe(10);
  });
});
