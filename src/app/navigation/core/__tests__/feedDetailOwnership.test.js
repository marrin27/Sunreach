import { resolveFeedDetailOwnership } from "../feedDetailOwnership";

describe("resolveFeedDetailOwnership", () => {
  it("resuelve ownership desde detailOrigin history", () => {
    const result = resolveFeedDetailOwnership({
      routeInfo: { path: "/post/post-9", sectionId: "Inicio", routeKey: "feed-detail" },
      detailOrigin: { originViewKey: "history" },
      activeSection: "Inicio",
    });

    expect(result).toEqual({
      ownerSection: "Historial",
      ownerViewKey: "history",
      ownerRouteKey: "history",
      status: "resolved",
    });
  });

  it("resuelve trend desde activeTrendId cuando no hay origin", () => {
    const result = resolveFeedDetailOwnership({
      routeInfo: { path: "/post/post-22", sectionId: "Inicio", routeKey: "feed-detail" },
      detailOrigin: null,
      activeSection: "Explorar",
      activeTrendId: "react",
    });

    expect(result).toEqual({
      ownerSection: "Explorar",
      ownerViewKey: "trend-react",
      ownerRouteKey: "trend-react",
      status: "resolved",
    });
  });

  it("marca unresolved fuera de feed detail", () => {
    const result = resolveFeedDetailOwnership({
      routeInfo: { path: "/home", sectionId: "Inicio", routeKey: "home" },
      detailOrigin: { originViewKey: "history" },
      activeSection: "Inicio",
    });

    expect(result.status).toBe("unresolved");
    expect(result.ownerSection).toBe("Inicio");
    expect(result.ownerRouteKey).toBe("home");
  });
});
