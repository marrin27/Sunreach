import {
  buildViewStateScopeValue,
  resolveViewStateScopeInitials,
} from "../viewStateScope.helpers.js";

describe("resolveViewStateScopeInitials", () => {
  it("prioritizes scoped values over fallback initials when they exist", () => {
    const result = resolveViewStateScopeInitials(
      {
        initialActiveTab: "my-forums",
        initialActiveForumId: "alerts",
      },
      {
        initialActiveTab: "home",
        initialActiveForumId: null,
        initialSelectedNewsId: null,
      }
    );

    expect(result).toEqual({
      initialActiveTab: "mis-forums",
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
        initialActiveTab: "home",
      }
    );

    expect(result.initialActiveTab).toBe("home");
  });
});


describe("buildViewStateScopeValue", () => {
  it("derives initialScrollTop from memory.scrollTop when initialScrollTop is not explicitly provided", () => {
    const result = buildViewStateScopeValue({
      routeKey: "explore:for-you",
      memory: { scrollTop: 245, activeTab: "for-you" },
      onRememberState: jest.fn(),
    });

    expect(result.initialScrollTop).toBe(245);
    expect(result.activeTab).toBe("for-you");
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
