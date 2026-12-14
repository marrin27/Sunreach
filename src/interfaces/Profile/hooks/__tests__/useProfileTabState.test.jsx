import { fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import useProfileTabState from "../useProfileTabState";

function ProfileTabHarness({ navigate }) {
  const { handleTimelineTabChange } = useProfileTabState({
    setActiveTab: jest.fn(),
    rememberProfileState: jest.fn(),
    navigate,
    buildProfileTabPath: (handle, tab) => `/u/${handle}/tabs/${tab}`,
    profileHandle: "hubcoin",
    activeTab: "news",
  });

  return (
    <button type="button" onClick={() => handleTimelineTabChange("lists")}>
      Lists
    </button>
  );
}

describe("useProfileTabState", () => {
  it("preserves returnTo, including the search query, when changing profile tabs", () => {
    const navigate = jest.fn();

    render(
      <MemoryRouter
        initialEntries={[
          "/u/hubcoin?userId=user-1&returnTo=%2Fexplore%2Fsearch%3Fq%3Dhubcoin",
        ]}
      >
        <ProfileTabHarness navigate={navigate} />
      </MemoryRouter>
    );

    fireEvent.click(screen.getByRole("button", { name: "Lists" }));

    expect(navigate).toHaveBeenCalledWith(
      "/u/hubcoin/tabs/lists?userId=user-1&returnTo=%2Fexplore%2Fsearch%3Fq%3Dhubcoin"
    );
  });
});
