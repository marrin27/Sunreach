import { act, renderHook } from "@testing-library/react";
import useListsRouteState from "../useListsRouteState";
import { buildListPath } from "@/application/routing/viewPaths";

function renderRouteState(overrides = {}) {
  const params = {
    setActiveListId: jest.fn(),
    rememberSnapshot: jest.fn(() => ({ scrollTop: 375 })),
    onNavigatePath: jest.fn(),
    buildListPath,
    closeListMenu: jest.fn(),
    ...overrides,
  };
  const { result } = renderHook(() => useListsRouteState(params));
  return { result, params };
}

describe("useListsRouteState", () => {
  it("stores the active list before navigating to it", () => {
    const { result, params } = renderRouteState();

    act(() => result.current.handleOpenList("saved-list"));

    expect(params.rememberSnapshot).toHaveBeenCalledWith(
      { activeListId: "saved-list" },
      { markRemembered: true }
    );
    expect(params.onNavigatePath).toHaveBeenCalledWith(buildListPath("saved-list"));
    expect(params.rememberSnapshot.mock.invocationCallOrder[0]).toBeLessThan(
      params.onNavigatePath.mock.invocationCallOrder[0]
    );
  });

  it("closes the list menu when opening a list", () => {
    const { result, params } = renderRouteState();

    act(() => result.current.handleOpenList("saved-list"));

    expect(params.closeListMenu).toHaveBeenCalledTimes(1);
  });

  it("does not set local state when the route navigates", () => {
    const { result, params } = renderRouteState();

    act(() => result.current.handleOpenList("saved-list"));

    expect(params.setActiveListId).not.toHaveBeenCalled();
  });

  it("falls back to local state when no navigation callback is provided", () => {
    const { result, params } = renderRouteState({ onNavigatePath: undefined });

    act(() => result.current.handleOpenList("saved-list"));

    expect(params.setActiveListId).toHaveBeenCalledWith("saved-list");
  });
});
