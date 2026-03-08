import { act, renderHook } from "@testing-library/react";
import { useAppNavigationController } from "../controllers/useAppNavigationController";

const baseDeps = () => ({
  activeSection: "Inicio",
  setActiveTrendId: jest.fn(),
  rememberViewState: jest.fn(),
  resetProfileNavigation: jest.fn(),
  navigationFacade: {
    goToSection: jest.fn((section) => ({ sectionId: section, path: `/${String(section).toLowerCase()}` })),
    openTrend: jest.fn(),
  },
  handleOpenOwnProfile: jest.fn(),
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
    deps.navigationFacade.goToSection = jest.fn(() => ({ sectionId: "Perfil", path: "/@yo" }));
    const { result } = renderHook(() => useAppNavigationController(deps));

    act(() => {
      result.current.handleNavigateSection("Perfil");
    });

    expect(deps.handleOpenOwnProfile).toHaveBeenCalled();
    expect(deps.navigationFacade.goToSection).toHaveBeenCalled();
  });

  it("abre y cierra trend en explorar", () => {
    const deps = baseDeps();
    const { result } = renderHook(() => useAppNavigationController(deps));

    act(() => {
      result.current.handleOpenTrend("trend-1", { scrollTop: 100 });
    });

    expect(deps.rememberViewState).toHaveBeenCalledWith("explore", { scrollTop: 100 });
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
