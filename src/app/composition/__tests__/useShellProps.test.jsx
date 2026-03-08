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
      getViewState: jest.fn((_, fallback) => fallback),
      ...overrides,
    };
  }

  it("expone wiring del shell", () => {
    const deps = createDeps();
    const { result } = renderHook(() => useShellProps(deps));

    expect(result.current.appShellValue.activeSection).toBe("Foros");
    expect(typeof result.current.interactionHandlers.openPostDetail).toBe("function");
  });

  it("ya no navega por URL al abrir detalles de feed", () => {
    const deps = createDeps();
    const { result } = renderHook(() => useShellProps(deps));

    result.current.interactionHandlers.openPostDetail({ id: "post-1" });
    result.current.interactionHandlers.openOpinionDetail({ id: "opinion-1" });

    expect(deps.navigateToPath).not.toHaveBeenCalled();
    expect(deps.rememberViewState).toHaveBeenCalledWith("foros", expect.objectContaining({
      selectedPostId: "post-1",
    }));
    expect(deps.rememberViewState).toHaveBeenCalledWith("foros", expect.objectContaining({
      selectedOpinionId: "opinion-1",
    }));
  });

  it("mantiene snapshots por vista al abrir feed", () => {
    const deps = createDeps({
      activeSection: "Historial",
      resolvedActiveSection: "Historial",
      getViewState: jest.fn(() => ({ activeTab: "personas", scrollTop: 333, selectedPostId: null })),
    });

    const { result } = renderHook(() => useShellProps(deps));
    result.current.interactionHandlers.openPostDetail({ id: "post-h" });

    expect(deps.rememberViewState).toHaveBeenCalledWith("history", {
      activeTab: "personas",
      scrollTop: 333,
      selectedPostId: "post-h",
    });
  });
});
