import { render, screen } from "@testing-library/react";
import ForumsMainContent from "../ForumsMainContent";

jest.mock("@/components/bars/ContextNoticeBar", () => () => null);

jest.mock("../../../contexts/ForumDetailContext", () => ({
  ForumDetailProvider: ({ children }) => children,
}));

jest.mock("../../../ForumDetail", () => () => null);
jest.mock("../../ForumsHomeTab/ForumsHomeTab", () => () => null);
jest.mock("../../ForumsTopControls/ForumsTopControls", () => () => null);
jest.mock("../../ForumList/ForumList", () => ({
  __esModule: true,
  default: ({ showRoleChip }) => (
    <div data-testid="forum-list" data-role-chip={String(Boolean(showRoleChip))} />
  ),
}));

jest.mock("@/i18n/I18nContext", () => ({
  useI18n: () => ({ t: (_key, _params, fallback) => fallback }),
}));

function createProps(activeTab, submittedSearchQuery = "") {
  return {
    detailSelection: {
      searchedForums: [],
      suggestedForums: [],
      forumsHomeForums: [],
      isSearchingForums: false,
      isLoadingForums: false,
      handleOpenForumDetail: jest.fn(),
    },
    filters: {
      activeTab,
      activeTopicFilter: null,
      submittedSearchQuery,
      forumLimitNotice: null,
      getCurrentRoleLabel: () => "Moderator",
      handleSearchSubmit: jest.fn(),
      handleSelectTab: jest.fn(),
      setActiveTopicFilter: jest.fn(),
      setSearchValue: jest.fn(),
      clearForumLimitNotice: jest.fn(),
      searchValue: "",
    },
    forumsMainTabs: [],
    forumsTopicFilters: [],
    navigation: { handleOpenProfile: jest.fn() },
  };
}

describe("ForumsMainContent forum role chips", () => {
  it("shows role chips in Suggested and forum searches regardless of selected tab", () => {
    const { rerender } = render(<ForumsMainContent {...createProps("suggested")} />);
    expect(screen.getByTestId("forum-list").getAttribute("data-role-chip")).toBe("true");

    for (const activeTab of ["home", "my-forums", "suggested"]) {
      rerender(
        <ForumsMainContent
          {...createProps(activeTab, "climate")}
        />
      );
      expect(screen.getByTestId("forum-list").getAttribute("data-role-chip")).toBe("true");
    }
  });
});
