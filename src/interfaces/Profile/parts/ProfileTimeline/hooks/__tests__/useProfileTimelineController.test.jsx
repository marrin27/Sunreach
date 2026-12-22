import { renderHook, waitFor } from "@testing-library/react";
import useProfileTimelineController from "../useProfileTimelineController";
import { listPublicListsByUser } from "@/features/lists/repositories/lists.repository";

const publicList = { id: "list-1", name: "Investigations Tracker" };
const profile = { handle: "hubcoin", timeline: [], hasMoreNews: false };

jest.mock("@/components/posts/contexts", () => ({
  usePostInteraction: () => ({ openPostDetail: jest.fn() }),
}));

jest.mock("@/components/feedback/contexts", () => ({
  useFeedback: () => ({ showFeedback: jest.fn() }),
}));

jest.mock("@/features/lists/contexts/ListsUserContext", () => ({
  useUserLists: () => ({
    lists: [],
    saveList: jest.fn(),
    unsaveList: jest.fn(),
  }),
}));

jest.mock("@/features/lists/repositories/lists.repository", () => ({
  listPublicListsByUser: jest.fn(),
}));

jest.mock("@/i18n/I18nContext", () => ({
  useI18n: () => ({ t: (_key, _params, fallback) => fallback }),
}));

jest.mock("@/features/user/repositories/currentUser", () => ({
  getCurrentUser: () => null,
}));

jest.mock("../../../../adapters/ProfilePostAdapter", () => ({
  createProfilePostBehaviorContract: () => ({}),
}));

describe("useProfileTimelineController", () => {
  beforeEach(() => {
    listPublicListsByUser.mockResolvedValue([publicList]);
  });

  it("loads public lists by profile handle when no user ID is available", async () => {
    const { result } = renderHook(() =>
      useProfileTimelineController({
        profile,
        profileUserId: "",
        isOwnProfile: false,
        activeTab: "lists",
      })
    );

    await waitFor(() => {
      expect(result.current.profileLists).toEqual([publicList]);
    });

    expect(listPublicListsByUser).toHaveBeenCalledWith("hubcoin");
  });
});
