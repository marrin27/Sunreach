import { fireEvent, render } from "@testing-library/react";
import FeedEntityBrowserPage from "../FeedEntityBrowserPage";
import { buildProfileNavigationPath } from "@/application/navigation/bridges/profile/profileNavigation";

const mockNavigate = jest.fn();

jest.mock("@/application/routing/clientNavigation", () => ({
  useClientNavigate: () => mockNavigate,
  useClientLocation: () => ({ pathname: "/u/tu_redaccion/news/news-1", search: "?tab=latest", state: null }),
}));

jest.mock("@/application/appShell/BrowserRouteHost", () => ({ children }) => <div>{children}</div>);

jest.mock("@/application/navigation/bridges/profile/profileNavigation", () => ({
  buildProfileNavigationPath: jest.fn(),
}));

jest.mock("@/components/feeds", () => ({
  FeedDetailPanel: (props) => (
    <div data-testid="feed-detail-panel">
      <button onClick={props.onBack}>back</button>
      <button onClick={() => props.onOpenProfile({ handle: "@autora" })}>open-profile</button>
    </div>
  ),
  OpinionDetailPanel: (props) => (
    <div data-testid="opinion-detail-panel">
      <button onClick={props.onBack}>back</button>
    </div>
  ),
}));

describe("FeedEntityBrowserPage", () => {
  beforeEach(() => {
    mockNavigate.mockClear();
    buildProfileNavigationPath.mockReset();
  });

  it("renders FeedDetailPanel for news entities", () => {
    expect(render(<FeedEntityBrowserPage entityType="news" entity={{ id: "news-1" }} />).getByTestId("feed-detail-panel")).toBeInTheDocument();
  });

  it("renders OpinionDetailPanel for opinion entities", () => {
    expect(render(<FeedEntityBrowserPage entityType="opinion" entity={{ id: "op-1" }} />).getByTestId("opinion-detail-panel")).toBeInTheDocument();
  });

  it("navigates to fallbackBackPath (replace) when closing the detail", () => {
    const { getByText } = render(
      <FeedEntityBrowserPage entityType="news" entity={{ id: "news-1" }} fallbackBackPath="/history/tabs/news" />
    );

    fireEvent.click(getByText("back"));

    expect(mockNavigate).toHaveBeenCalledWith("/history/tabs/news", { replace: true });
  });

  it("uses HOME_PATH when there is no fallbackBackPath", () => {
    const { getByText } = render(<FeedEntityBrowserPage entityType="news" entity={{ id: "news-1" }} />);

    fireEvent.click(getByText("back"));

    expect(mockNavigate).toHaveBeenCalledWith("/home", { replace: true });
  });

  it("navigates to the resolved profile path when opening a profile from the detail", () => {
    buildProfileNavigationPath.mockReturnValue("/u/autora");

    const { getByText } = render(<FeedEntityBrowserPage entityType="news" entity={{ id: "news-1" }} />);

    fireEvent.click(getByText("open-profile"));

    expect(buildProfileNavigationPath).toHaveBeenCalledWith(
      { handle: "@autora" },
      expect.objectContaining({ currentPath: "/u/tu_redaccion/news/news-1?tab=latest" })
    );
    expect(mockNavigate).toHaveBeenCalledWith("/u/autora");
  });
});