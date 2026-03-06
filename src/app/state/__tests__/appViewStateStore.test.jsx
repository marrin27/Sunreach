import { renderHook } from "@testing-library/react";
import {
  defaultExploreState,
  defaultHomeState,
  defaultProfileState,
  resolveViewFallbackById,
  useAppViewStateStore,
} from "../appViewStateStore";

describe("appViewStateStore", () => {
  it("resuelve fallbacks por viewId", () => {
    expect(resolveViewFallbackById()).toBe(defaultHomeState);
    expect(resolveViewFallbackById("explore")).toBe(defaultExploreState);
    expect(resolveViewFallbackById("profile:pepe")).toBe(defaultProfileState);
  });

  it("arma el estado de rutas y remember handlers", () => {
    const registry = {
      home: { scrollTop: 24, selectedPostId: "post-home" },
      explore: { activeTab: "siguiendo", scrollTop: 55 },
      "explore-search": { activeTab: "top", scrollTop: 9, selectedPostId: "post-explore" },
      "trend-java": { scrollTop: 88, selectedPostId: "post-trend" },
      "profile:ana": { scrollTop: 12, selectedPostId: "post-profile", activeTab: "respuestas" },
      history: { activeTab: "personas", scrollTop: 412, selectedPostId: "post-history" },
    };

    const rememberViewState = jest.fn();
    const getViewState = jest.fn((viewId, fallback) => registry[viewId] ?? fallback);

    const { result } = renderHook(() =>
      useAppViewStateStore({
        getViewState,
        rememberViewState,
        routeInfo: {
          routeKey: "trend-java",
          params: { postId: "from-route" },
          detailOrigin: {
            originViewKey: "history",
            originSnapshot: { activeTab: "personas", scrollTop: 412 },
          },
        },
        activeTrendId: "java",
        activeProfileHandle: "ana",
      })
    );

    expect(result.current.homeScopeValue.initialSelectedPostId).toBe("from-route");
    expect(result.current.exploreViewState.scrollTop).toBe(55);
    expect(result.current.trendViewState.selectedPostId).toBe("post-trend");
    expect(result.current.profileViewState.activeTab).toBe("posts");
    expect(result.current.postDetailOrigin.originViewKey).toBe("history");
    expect(result.current.originViewState.scrollTop).toBe(412);

    result.current.rememberTrendStateHandler({ selectedPostId: "new-trend-post" });
    result.current.rememberProfileState({ selectedPostId: "new-profile-post" });

    expect(rememberViewState).toHaveBeenCalledWith("trend-java", {
      selectedPostId: "new-trend-post",
    });
    expect(rememberViewState).toHaveBeenCalledWith("profile:ana", {
      selectedPostId: "new-profile-post",
    });
  });
});
