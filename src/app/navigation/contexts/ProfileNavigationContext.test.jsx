import { renderHook, act } from "@testing-library/react";
import {
  resolveProfileHandleForNavigation,
  useProfileNavigationController,
} from "./ProfileNavigationContext";

describe("ProfileNavigationContext", () => {
  it("resuelve handle de navegación por handle/id/displayName", () => {
    const byHandle = resolveProfileHandleForNavigation({ handle: "@radardeportivo" });
    const byId = resolveProfileHandleForNavigation({ id: "agenciaglobal" });
    const byDisplayName = resolveProfileHandleForNavigation({ displayName: "Agencia Global" });

    expect(byHandle).toBe("@radardeportivo");
    expect(byId).toBe("@agenciaglobal");
    expect(byDisplayName).toBe("@agenciaglobal");
  });

  it("al volver desde perfil restaura Historial cuando el origen es history", () => {
    const setActiveSection = jest.fn();
    const setActiveTrendId = jest.fn();
    const setPendingSearchQuery = jest.fn();
    const rememberViewState = jest.fn();
    const getViewState = jest.fn(() => null);
    const resolveViewFallback = jest.fn(() => null);

    const { result } = renderHook(() =>
      useProfileNavigationController({
        activeSection: "Historial",
        activeTrendId: null,
        setActiveSection,
        setActiveTrendId,
        setPendingSearchQuery,
        rememberViewState,
        getViewState,
        resolveViewFallback,
      })
    );

    act(() => {
      result.current.openProfile(
        { handle: "@radardeportivo" },
        {
          originView: "history",
          originSection: "Historial",
          stateSnapshot: { activeTab: "people", scrollTop: 320 },
        }
      );
    });

    act(() => {
      result.current.closeProfile();
    });

    expect(rememberViewState).toHaveBeenCalledWith(
      "history",
      expect.objectContaining({ activeTab: "people", scrollTop: 320 })
    );
    expect(setActiveSection).toHaveBeenCalledWith("Historial");
  });
});

