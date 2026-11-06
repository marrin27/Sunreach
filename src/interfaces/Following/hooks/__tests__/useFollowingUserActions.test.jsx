import { act, renderHook } from "@testing-library/react";
import useFollowingUserActions from "../useFollowingUserActions";

describe("useFollowingUserActions", () => {
  it("requests and confirms an unfollow", async () => {
    const preferences = {
      setFollowingState: jest.fn(),
      toggleNotifications: jest.fn(),
      isFollowing: jest.fn(() => true),
      hasFeedback: false,
    };
    const { result } = renderHook(() =>
      useFollowingUserActions({
        preferences,
        canFollowMore: true,
        profiles: [{ id: "user-1" }],
      })
    );

    act(() => result.current.handleToggleFollowing("user-1"));

    expect(result.current.isUnfollowConfirmOpen).toBe(true);
    expect(preferences.setFollowingState).not.toHaveBeenCalled();

    await act(async () => {
      await result.current.confirmUnfollow();
    });

    expect(preferences.setFollowingState).toHaveBeenCalledWith("user-1", false);
    expect(result.current.isUnfollowConfirmOpen).toBe(false);
  });
});
