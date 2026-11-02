import { act, renderHook } from "@testing-library/react";
import useListsRouteState from "../useListsRouteState";
import { buildListPath } from "@/application/routing/viewPaths";

describe("useListsRouteState", () => {
  it("stores the current overview scroll snapshot before opening a list", () => {
    const rememberSnapshot = jest.fn(() => ({ scrollTop: 375 }));
    const onNavigatePath = jest.fn();
    const setActiveListId = jest.fn();
    const closeListMenu = jest.fn();

    const { result } = renderHook(() =>
      useListsRouteState({
        setActiveListId,
        rememberSnapshot,
        onNavigatePath,
        buildListPath,
        closeListMenu,
      })
    );

    act(() => result.current.handleOpenList("saved-list"));

    expect(rememberSnapshot).toHaveBeenCalledWith(
      { activeListId: "saved-list" },
      { markRemembered: true }
    );
    expect(setActiveListId).toHaveBeenCalledWith("saved-list");
    expect(onNavigatePath).toHaveBeenCalledWith(buildListPath("saved-list"));
    expect(rememberSnapshot.mock.invocationCallOrder[0]).toBeLessThan(
      onNavigatePath.mock.invocationCallOrder[0]
    );
  });
});
