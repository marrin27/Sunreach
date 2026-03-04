import { act, renderHook } from "@testing-library/react";
import { useAppNavigationController } from "../controllers/useAppNavigationController";

const baseDeps = () => ({
  activeSection: "Inicio",
  setActiveSection: jest.fn(),
  activeTrendId: null,
  setActiveTrendId: jest.fn(),
  rememberViewState: jest.fn(),
  resetProfileNavigation: jest.fn(),
  navigateToPath: jest.fn(),
  getPathFromSection: jest.fn((section, params) =>
    params?.trendId ? `/explorar/${params.trendId}` : `/${section.toLowerCase()}`
  ),
  handleOpenOwnProfile: jest.fn(),
  resolveDestinationId: jest.fn((value) => value),
  sectionFromDestination: jest.fn((value) => value),
  navigationDestinations: { MAS: "MAS" },
  defaultForosState: { activeTab: "inicio" },
  normalizeProfileHandle: jest.fn((value) => value),
  activeProfileHandle: "ana",
  currentProfileHandle: "yo",
  handleOpenProfile: jest.fn(),
  getProfileByHandle: jest.fn(() => ({ handle: "ana" })),
  clearComposerReturnContext: jest.fn(),
  clearComposerForumContext: jest.fn(),
  setPendingComposer: jest.fn(),
  pendingSearchQuery: null,
  setPendingSearchQuery: jest.fn(),
});

describe("useAppNavigationController", () => {
  it("navega a perfil propio desde sidebar", () => {
    const deps = baseDeps();
    deps.sectionFromDestination = jest.fn(() => "Perfil");
    const { result } = renderHook(() => useAppNavigationController(deps));

    act(() => {
      result.current.handleNavigateSection("Perfil");
    });

    expect(deps.handleOpenOwnProfile).toHaveBeenCalled();
    expect(deps.navigateToPath).not.toHaveBeenCalled();
  });

  it("abre y cierra trend en explorar", () => {
    const deps = baseDeps();
    const { result } = renderHook(() => useAppNavigationController(deps));

    act(() => {
      result.current.handleOpenTrend("trend-1", { scrollTop: 100 });
    });

    expect(deps.rememberViewState).toHaveBeenCalledWith("explore", { scrollTop: 100 });
    expect(deps.setActiveSection).toHaveBeenCalledWith("Explorar");
    expect(deps.setActiveTrendId).toHaveBeenCalledWith("trend-1");

    act(() => {
      result.current.handleCloseTrend();
    });

    expect(deps.setActiveTrendId).toHaveBeenLastCalledWith(null);
  });

  it("sale de búsqueda y vuelve al perfil de origen", () => {
    const deps = baseDeps();
    deps.activeSection = "Explorar";
    const { result } = renderHook(() => useAppNavigationController(deps));

    act(() => {
      result.current.handleSubmitGlobalSearch("economia", {
        originView: "profile:ana",
        originSection: "Perfil",
        originProfileHandle: "ana",
      });
    });

    act(() => {
      result.current.handleExploreSearchExit();
    });

    expect(deps.handleOpenProfile).toHaveBeenCalled();
  });
});
