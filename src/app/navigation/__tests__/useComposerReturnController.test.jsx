import { act, renderHook } from "@testing-library/react";
import { useComposerReturnController } from "../controllers/useComposerReturnController";

describe("useComposerReturnController", () => {
  it("regresa al perfil al cerrar composer", () => {
    const deps = {
      activeSection: "Perfil",
      activeProfileHandle: "ana",
      activeTrendId: null,
      rememberViewState: jest.fn(),
      navigateToPath: jest.fn(),
      getPathFromSection: jest.fn((section) => `/${section.toLowerCase()}`),
      setActiveSection: jest.fn(),
      setActiveTrendId: jest.fn(),
      setPendingSearchQuery: jest.fn(),
      resetProfileNavigation: jest.fn(),
      handleOpenProfile: jest.fn(),
      getProfileByHandle: jest.fn(() => ({ handle: "ana" })),
      normalizeProfileHandle: jest.fn((value) => value),
      currentProfileHandle: "yo",
    };

    const { result } = renderHook(() => useComposerReturnController(deps));

    act(() => {
      result.current.handleRequestAddNews({
        originView: "profile:ana",
        originSection: "Perfil",
        originProfileHandle: "ana",
      });
    });

    act(() => {
      result.current.handleComposerClosed();
    });

    expect(deps.handleOpenProfile).toHaveBeenCalled();
    expect(deps.setActiveSection).toHaveBeenCalledWith("Perfil");
    expect(deps.resetProfileNavigation).toHaveBeenCalled();
  });

  it("limpia contexto cuando no hay retorno", () => {
    const deps = {
      activeSection: "Inicio",
      activeProfileHandle: null,
      activeTrendId: null,
      rememberViewState: jest.fn(),
      navigateToPath: jest.fn(),
      getPathFromSection: jest.fn(),
      setActiveSection: jest.fn(),
      setActiveTrendId: jest.fn(),
      setPendingSearchQuery: jest.fn(),
      resetProfileNavigation: jest.fn(),
      handleOpenProfile: jest.fn(),
      getProfileByHandle: jest.fn(),
      normalizeProfileHandle: jest.fn((value) => value),
      currentProfileHandle: "yo",
    };

    const { result } = renderHook(() => useComposerReturnController(deps));

    act(() => {
      result.current.handleComposerClosed();
    });

    expect(result.current.composerForumContext).toBeNull();
    expect(result.current.composerPresetPost).toBeNull();
  });
});
