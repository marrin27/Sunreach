import { act, renderHook } from "@testing-library/react";
import { I18nProvider } from "@/i18n/I18nContext";
import { buildListPath } from "@/application/routing/viewPaths";
import useListsDetailActions from "../useListsDetailActions";

describe("useListsDetailActions", () => {
  it("returns to the overview with its saved scroll position", () => {
    const rememberSnapshot = jest.fn();
    const onNavigatePath = jest.fn();
    const wrapper = ({ children }) => <I18nProvider>{children}</I18nProvider>;
    const { result } = renderHook(
      () =>
        useListsDetailActions({
          activeList: null,
          activeListId: "saved-list",
          closeListEditorModal: jest.fn(),
          closeListMenu: jest.fn(),
          createList: jest.fn(),
          editValues: {},
          editingList: null,
          isCreatingList: false,
          onNavigatePath,
          overviewScrollTop: 375,
          removeList: jest.fn(),
          rememberSnapshot,
          selectedListIds: new Set(),
          setActiveListId: jest.fn(),
          setEditValues: jest.fn(),
          setSelectedNewsId: jest.fn(),
          showFeedback: jest.fn(),
          updateList: jest.fn(),
          cancelBulkDelete: jest.fn(),
        }),
      { wrapper }
    );

    act(() => result.current.handleBackToOverview());

    expect(rememberSnapshot).toHaveBeenCalledWith(
      {
        activeListId: null,
        selectedNewsId: null,
        addingNewsForList: null,
        scrollTop: 375,
      },
      { markRemembered: true }
    );
    expect(onNavigatePath).toHaveBeenCalledWith(buildListPath());
    expect(rememberSnapshot.mock.invocationCallOrder[0]).toBeLessThan(
      onNavigatePath.mock.invocationCallOrder[0]
    );
  });
});
