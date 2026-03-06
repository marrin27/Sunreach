import { renderHook } from "@testing-library/react";
import { useShellProps } from "../useShellProps";

describe("useShellProps", () => {
  function createDeps(overrides = {}) {
    return {
      activeSection: "Foros",
      resolvedActiveSection: "Foros",
      activeTrendId: null,
      activeProfileHandle: "ana",
      profileFallbackData: null,
      profileReturnInfo: null,
      normalizeProfileHandle: (value) => value,
      currentProfileHandle: "yo",
      composerController: {
        pendingComposer: false,
        composerReturnInfo: null,
        handleRequestAddNews: jest.fn(),
      },
      navigationController: {
        handleNavigateSection: jest.fn(),
        handleSubmitGlobalSearch: jest.fn(),
        handlePrefillExploreSearch: jest.fn(),
        pendingSearchQuery: null,
        pendingExploreSearchInput: null,
        handlePendingSearchHandled: jest.fn(),
        handlePendingExploreSearchInputHandled: jest.fn(),
        handleExploreSearchExit: jest.fn(),
      },
      handleLogout: jest.fn(),
      handleOpenOwnProfile: jest.fn(),
      handleOpenProfile: jest.fn(),
      handleCloseProfile: jest.fn(),
      resetProfileNavigation: jest.fn(),
      navigateToPath: jest.fn(),
      rememberViewState: jest.fn(),
      ...overrides,
    };
  }

  it("expone wiring del shell", () => {
    const deps = createDeps();

    const { result } = renderHook(() => useShellProps(deps));

    expect(result.current.appShellValue.activeSection).toBe("Foros");
    expect(result.current.appShellValue.onLogout).toBe(deps.handleLogout);
    expect(typeof result.current.interactionHandlers.openPostDetail).toBe("function");
  });

  it("recuerda estado correcto al abrir detalle de post desde Foros", () => {
    const deps = createDeps();

    const { result } = renderHook(() => useShellProps(deps));

    result.current.interactionHandlers.openPostDetail({ id: "post-1" });

    expect(deps.navigateToPath).toHaveBeenCalledWith("/post/post-1");
    expect(deps.rememberViewState).toHaveBeenCalledWith("foros", {
      selectedPostId: "post-1",
      selectedOpinionId: null,
      selectedNewsId: null,
    });
  });
  it("navega al recurso de opinión al abrir detalle", () => {
    const deps = createDeps();

    const { result } = renderHook(() => useShellProps(deps));

    result.current.interactionHandlers.openOpinionDetail({ id: "opinion-1" });

    expect(deps.navigateToPath).toHaveBeenCalledWith("/opinion/opinion-1");
    expect(deps.rememberViewState).toHaveBeenCalledWith("foros", {
      selectedOpinionId: "opinion-1",
      selectedNewsId: null,
    });
  });


  it("incluye mediaId en la ruta del post cuando se abre desde miniatura", () => {
    const deps = createDeps();

    const { result } = renderHook(() => useShellProps(deps));

    result.current.interactionHandlers.openPostDetail({ id: "post-1" }, { mediaId: "post-1-media-main" });

    expect(deps.navigateToPath).toHaveBeenCalledWith("/post/post-1?media=post-1-media-main");
  });

  it("incluye mediaId en la ruta de opinión cuando se abre desde miniatura", () => {
    const deps = createDeps();

    const { result } = renderHook(() => useShellProps(deps));

    result.current.interactionHandlers.openOpinionDetail(
      { id: "opinion-1" },
      { mediaId: "opinion-1-media-main" }
    );

    expect(deps.navigateToPath).toHaveBeenCalledWith("/opinion/opinion-1?media=opinion-1-media-main");
  });

});
