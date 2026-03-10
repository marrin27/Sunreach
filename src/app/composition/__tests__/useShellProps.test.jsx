import { renderHook } from "@testing-library/react";
import { useShellProps } from "../useShellProps";

const mockLocation = { state: null };

jest.mock("react-router-dom", () => ({
  ...jest.requireActual("react-router-dom"),
  useLocation: () => mockLocation,
}));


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
      navigationFacade: {
        openFeed: jest.fn(),
        closeFeed: jest.fn(),
      },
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

    expect(deps.navigationFacade.openFeed).toHaveBeenCalledWith(
      expect.objectContaining({ entityType: "post" }),
      expect.objectContaining({ activeSection: "Foros" })
    );
    expect(deps.navigationFacade.openFeed).toHaveBeenCalledWith(
      expect.objectContaining({ entityType: "opinion" }),
      expect.objectContaining({ activeSection: "Foros" })
    );
  });

  it("expone una única API de cierre con aliases estrictos", () => {
    const deps = createDeps();
    const { result } = renderHook(() => useShellProps(deps));

    expect(result.current.interactionHandlers.closeFeedDetail).toBe(
      result.current.interactionHandlers.closeFeedSelection
    );
    expect(result.current.interactionHandlers.closeFeedMedia).toBe(
      result.current.interactionHandlers.closeFeedSelection
    );
  });

  it("mantiene snapshots por vista al abrir feed", () => {
    const deps = createDeps({
      activeSection: "Historial",
      resolvedActiveSection: "Historial",
    });

    const { result } = renderHook(() => useShellProps(deps));
    result.current.interactionHandlers.openPostDetail({ id: "post-h" });

    expect(deps.navigationFacade.openFeed).toHaveBeenCalledWith(
      expect.objectContaining({ entityType: "post" }),
      expect.objectContaining({ activeSection: "Historial" })
    );
  });
});
