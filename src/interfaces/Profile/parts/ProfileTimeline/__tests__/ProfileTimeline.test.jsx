import { fireEvent, render, screen } from "@testing-library/react";
import { I18nProvider } from "@/i18n/I18nContext";
import ProfileTimeline from "../ProfileTimeline";

const mockNavigate = jest.fn();
const mockHandleToggleSaveList = jest.fn();
const publicList = {
  id: "list-1",
  routeId: "list-1",
  name: "Investigations Tracker",
  visibility: "public",
  createdBy: {
    displayName: "Hubcoin",
    handle: "hubcoin",
    isCurrentUser: false,
  },
};

jest.mock("@/application/routing/clientNavigation", () => ({
  useClientNavigate: () => mockNavigate,
}));

jest.mock("@/application/routing/viewPaths", () => ({
  buildListPath: (listId) => `/lists/${listId}`,
}));

jest.mock("@/features/lists/contexts/ListsUserContext", () => ({
  useUserLists: () => ({ removeList: jest.fn() }),
}));

jest.mock("@/components/posts", () => ({
  POST_ITEM_TYPE: { news: "news", opinion: "opinion" },
  PostItemList: () => null,
}));

jest.mock("../hooks/useProfileTimelineController", () => ({
  __esModule: true,
  default: () => ({
    timelineEntries: [],
    profileOpinions: [],
    profileLists: [publicList],
    isOwnProfile: false,
    savedListIds: new Set(),
    profileNewsPostBehaviorContract: {},
    profileOpinionPostBehaviorContract: {},
    handleTabChange: jest.fn(),
    handleToggleSaveList: mockHandleToggleSaveList,
    hasMoreTimeline: false,
    isLoadingTimeline: false,
    timelineError: null,
    isLoadingOpinions: false,
    opinionsError: null,
    isLoadingLists: false,
    listsError: null,
    loadMoreTimeline: jest.fn(),
  }),
}));

describe("ProfileTimeline public lists", () => {
  it("opens a public list and exposes its save action", () => {
    render(
      <I18nProvider>
        <ProfileTimeline
          activeTab="lists"
          onTabChange={jest.fn()}
          onRememberState={jest.fn()}
          profile={{ handle: "hubcoin" }}
          isOwnProfile={false}
        />
      </I18nProvider>
    );

    fireEvent.click(screen.getByRole("button", { name: "Save list" }));
    expect(mockHandleToggleSaveList).toHaveBeenCalledWith(
      null,
      expect.objectContaining({ id: "list-1" })
    );

    fireEvent.click(
      screen.getByRole("button", { name: "Open list Investigations Tracker" })
    );
    expect(mockNavigate).toHaveBeenCalledWith("/lists/list-1");
  });
});
