import { fireEvent, render, screen } from "@testing-library/react";
import { I18nProvider } from "@/i18n/I18nContext";
import ListsPage from "../Lists.page";

const mockList = {
  id: "list-1",
  name: "Reading list",
  description: "",
  visibility: "private",
  createdBy: { id: "user-1", handle: "@reader", displayName: "Reader", isCurrentUser: true },
  news: [],
};

jest.mock("@/application/appShell/context/AppShellContext", () => ({
  useAppShell: () => ({
    activeSection: "Lists",
    onNavigateSection: jest.fn(),
    onLogout: jest.fn(),
    onRequestAddPost: jest.fn(),
    onOpenProfile: jest.fn(),
    onSubmitGlobalSearch: jest.fn(),
  }),
}));

jest.mock("@/application/state/context/ViewStateScopeContext", () => ({
  useViewStateScope: () => ({}),
}));

jest.mock("@/components/feedback/contexts", () => ({
  useFeedback: () => ({ showFeedback: jest.fn() }),
}));

jest.mock("@/components/posts/contexts", () => ({
  usePostInteraction: () => ({ openPostDetail: jest.fn() }),
  PostProfileProvider: ({ children }) => children,
}));

// One stable object: list detail keeps effects keyed on these actions, so a mock
// that returned new functions on every render would re-run them continuously.
const mockUserLists = {
  lists: [mockList],
  listsError: false,
  listPostsLoadingId: null,
  listPostsErrorId: null,
  loadListPosts: jest.fn(),
  clearListPosts: jest.fn(),
  persistListSort: jest.fn(() => Promise.resolve()),
  movePostToIndex: jest.fn(),
  saveList: jest.fn(),
  unsaveList: jest.fn(),
  createList: jest.fn(),
  updateList: jest.fn(),
  removeList: jest.fn(),
};

jest.mock("@/features/lists/contexts/ListsUserContext", () => ({
  useUserLists: () => mockUserLists,
}));

jest.mock("@/features/user", () => ({
  useFeaturedSources: () => ({ featuredSources: [], error: false }),
}));

jest.mock("@/hooks/useScrollRestore", () => {
  const React = require("react");
  return {
    useScrollRestore: () => ({
      rememberState: React.useCallback(() => ({}), []),
      didRememberRef: React.useRef(false),
    }),
  };
});

jest.mock("../hooks/useListsNavigation", () => ({
  __esModule: true,
  default: () => ({
    handleNavigate: jest.fn(),
    handleAddPost: jest.fn(),
    handleLogout: jest.fn(),
    handleOpenProfile: jest.fn(),
  }),
}));

jest.mock("@/components/posts", () => ({
  NewsDetailPanel: ({ news, onBack, initialConversationMode }) => (
    <section data-testid="news-detail-panel" data-conversation-mode={initialConversationMode}>
      <h2>{news.title}</h2>
      <button type="button" onClick={onBack}>Return to add-news results</button>
    </section>
  ),
}));

jest.mock("@/layout/AppThreeColumnScreen", () => ({
  __esModule: true,
  default: ({ main, aside, sidebar }) => (
    <div>{sidebar}{main}{aside}</div>
  ),
}));

jest.mock("@/components/menus/NavigationSidebar", () => ({
  NavigationSidebar: () => <nav />,
}));

jest.mock("@/hooks/useSidebarActionsValue", () => ({
  useSidebarActionsValue: () => ({}),
}));

jest.mock("../parts/ListsAside/ListsAside", () => ({
  __esModule: true,
  default: () => null,
}));

jest.mock("../parts/ListsModalHost/ListsModalHost", () => ({
  __esModule: true,
  default: () => null,
}));

jest.mock("../AddNewsToList", () => {
  const { useAddNewsToListContext } = require("../contexts/AddNewsToListContext");
  return function MockAddNewsToList({ targetList }) {
    const context = useAddNewsToListContext();
    return (
      <section>
        <h1>Add news to {targetList.name}</h1>
        <button
          type="button"
          onClick={() =>
            context.postBehaviorContract.onOpenDetail(
              { id: "news-1", title: "Preview headline" },
              { conversationMode: "contribution" }
            )
          }
        >
          Preview news
        </button>
        <button type="button" onClick={context.onBack}>Close add-news flow</button>
      </section>
    );
  };
});

function renderListsPage() {
  return render(
    <I18nProvider>
      <ListsPage />
    </I18nProvider>
  );
}

describe("ListsPage add-news flow", () => {
  it("starts from overview and detail, previews a post, returns, and closes", () => {
    renderListsPage();

    expect(screen.getByRole("region", { name: "Saved lists" })).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Actions for Reading list" }));
    fireEvent.click(screen.getByRole("button", { name: "Add Post" }));
    expect(screen.getByRole("region", { name: "Add news to a list" })).toBeTruthy();
    expect(screen.getByRole("heading", { name: "Add news to Reading list" })).toBeTruthy();

    fireEvent.click(screen.getByRole("button", { name: "Close add-news flow" }));
    expect(screen.getByRole("button", { name: "Open list Reading list" })).toBeTruthy();

    fireEvent.click(screen.getByRole("button", { name: "Open list Reading list" }));
    expect(screen.getByRole("region", { name: "Detail of Reading list" })).toBeTruthy();
    expect(screen.getByRole("heading", { name: "Reading list" })).toBeTruthy();

    fireEvent.click(screen.getByRole("button", { name: "More options" }));
    fireEvent.click(screen.getAllByRole("button", { name: "Add Post" })[0]);
    expect(screen.getByRole("heading", { name: "Add news to Reading list" })).toBeTruthy();

    fireEvent.click(screen.getByRole("button", { name: "Preview news" }));
    expect(screen.getByRole("heading", { name: "Preview headline" })).toBeTruthy();
    expect(screen.getByRole("region", { name: "Add news to a list" })).toBeTruthy();
    expect(screen.getByTestId("news-detail-panel").dataset.conversationMode).toBe("contribution");

    fireEvent.click(screen.getByRole("button", { name: "Return to add-news results" }));
    expect(screen.getByRole("button", { name: "Preview news" })).toBeTruthy();

    fireEvent.click(screen.getByRole("button", { name: "Close add-news flow" }));
    expect(screen.getByRole("heading", { name: "Reading list" })).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Back to your lists" }));
    expect(screen.getByRole("button", { name: "Open list Reading list" })).toBeTruthy();
  });
});
