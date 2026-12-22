import { act, renderHook } from "@testing-library/react";
import { I18nProvider } from "@/i18n/I18nContext";
import { buildListPath } from "@/application/routing/viewPaths";
import useListsDetailActions from "../useListsDetailActions";

const wrapper = ({ children }) => <I18nProvider>{children}</I18nProvider>;

/**
 * Renders the hook with exactly the params `useListsController` passes, so a
 * param the controller does not provide can never be hidden by the test.
 */
function renderDetailActions(overrides = {}) {
  const params = {
    activeList: null,
    activeListId: "saved-list",
    closeListEditorModal: jest.fn(),
    closeListMenu: jest.fn(),
    createList: jest.fn(),
    editValues: {},
    editingList: null,
    isCreatingList: false,
    onNavigatePath: jest.fn(),
    removeList: jest.fn().mockResolvedValue(true),
    rememberSnapshot: jest.fn(),
    selectedListIds: new Set(),
    setActiveListId: jest.fn(),
    setEditValues: jest.fn(),
    showFeedback: jest.fn(),
    updateList: jest.fn(),
    cancelBulkDelete: jest.fn(),
    ...overrides,
  };
  const { result } = renderHook(() => useListsDetailActions(params), { wrapper });
  return { result, params };
}

describe("useListsDetailActions", () => {
  it("returns to the overview", () => {
    const { result, params } = renderDetailActions();

    act(() => result.current.handleBackToOverview());

    expect(params.rememberSnapshot).toHaveBeenCalledWith(
      {
        activeListId: null,
        selectedNewsId: null,
      },
      { markRemembered: true }
    );
    expect(params.onNavigatePath).toHaveBeenCalledWith(buildListPath());
    expect(params.rememberSnapshot.mock.invocationCallOrder[0]).toBeLessThan(
      params.onNavigatePath.mock.invocationCallOrder[0]
    );
  });

  it("navigates without touching local state when a route callback exists", () => {
    const { result, params } = renderDetailActions();

    act(() => result.current.handleBackToOverview());

    expect(params.setActiveListId).not.toHaveBeenCalled();
  });

  it("falls back to local state when no route callback is provided", () => {
    const { result, params } = renderDetailActions({ onNavigatePath: undefined });

    act(() => result.current.handleBackToOverview());

    expect(params.setActiveListId).toHaveBeenCalledWith(null);
  });

  it("leaves the detail when the open list is deleted", async () => {
    const list = { id: "saved-list", name: "Saved" };
    const { result, params } = renderDetailActions();

    act(() => result.current.confirms.requestDeleteConfirm(list));
    await act(async () => {
      await result.current.confirms.confirmDelete();
    });

    expect(params.removeList).toHaveBeenCalledWith("saved-list");
    expect(params.onNavigatePath).toHaveBeenCalledWith(buildListPath());
  });

  it("stays on the detail when a different list is deleted", async () => {
    const list = { id: "other-list", name: "Other" };
    const { result, params } = renderDetailActions();

    act(() => result.current.confirms.requestDeleteConfirm(list));
    await act(async () => {
      await result.current.confirms.confirmDelete();
    });

    expect(params.removeList).toHaveBeenCalledWith("other-list");
    expect(params.onNavigatePath).not.toHaveBeenCalled();
  });

  it("keeps the list open and reports a failed API deletion", async () => {
    const list = { id: "saved-list", name: "Saved" };
    const { result, params } = renderDetailActions({
      removeList: jest.fn().mockRejectedValue(new Error("Request failed")),
    });

    act(() => result.current.confirms.requestDeleteConfirm(list));
    await act(async () => {
      await result.current.confirms.confirmDelete();
    });

    expect(params.onNavigatePath).not.toHaveBeenCalled();
    expect(params.showFeedback).toHaveBeenCalledWith(
      expect.objectContaining({ message: "The list action could not be completed." })
    );
  });

  it("removes a bulk selection and leaves the detail only once when it includes the active list", async () => {
    const { result, params } = renderDetailActions({
      selectedListIds: new Set(["saved-list", "other-list", "ver-mas-tarde"]),
    });

    act(() => result.current.confirms.openBulkDeleteConfirm(true));
    await act(async () => {
      await result.current.confirms.confirmBulkDelete();
    });

    expect(params.removeList.mock.calls).toEqual([["saved-list"], ["other-list"]]);
    expect(params.onNavigatePath).toHaveBeenCalledTimes(1);
    expect(params.onNavigatePath).toHaveBeenCalledWith(buildListPath());
    expect(params.cancelBulkDelete).toHaveBeenCalledTimes(1);
  });
});
