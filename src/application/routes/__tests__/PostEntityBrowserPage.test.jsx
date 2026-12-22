import { fireEvent, render } from "@testing-library/react";
import PostEntityBrowserPage from "../PostEntityBrowserPage";
import { buildProfileNavigationPath } from "@/application/navigation/bridges/profile/profileNavigation";

const mockNavigate = jest.fn();
let mockLocation = { pathname: "/u/tu_redaccion/news/news-1", search: "?tab=latest", state: null };

jest.mock("@/application/routing/clientNavigation", () => ({
  useClientNavigate: () => mockNavigate,
  useClientLocation: () => mockLocation,
}));

jest.mock("@/application/appShell/BrowserRouteHost", () => ({ children }) => <div>{children}</div>);
jest.mock("@/application/navigation/bridges/profile/profileNavigation", () => ({
  buildProfileNavigationPath: jest.fn(),
}));

jest.mock("@/components/posts", () => ({
  PostDetailPanel: (props) => (
    <div data-testid="post-detail-panel" data-disable-route-shell={String(props.disableRouteShell)}>
      <button onClick={props.onBack}>back</button>
      <button onClick={() => props.onOpenProfile({ handle: "@autora" })}>open-profile</button>
    </div>
  ),
  OpinionDetailPanel: (props) => (
    <div data-testid="opinion-detail-panel" data-disable-route-shell={String(props.disableRouteShell)}>
      <button onClick={props.onBack}>back</button>
    </div>
  ),
}));

describe("PostEntityBrowserPage", () => {
  beforeEach(() => {
    mockNavigate.mockClear();
    buildProfileNavigationPath.mockReset();
    mockLocation = { pathname: "/u/tu_redaccion/news/news-1", search: "?tab=latest", state: null };
  });

  it("renders PostDetailPanel for news entities", () => {
    expect(render(<PostEntityBrowserPage entityType="news" entity={{ id: "news-1" }} />).getByTestId("post-detail-panel")).toBeInTheDocument();
  });

  it("renders OpinionDetailPanel for opinion entities", () => {
    expect(render(<PostEntityBrowserPage entityType="opinion" entity={{ id: "op-1" }} />).getByTestId("opinion-detail-panel")).toBeInTheDocument();
  });

  it("navigates to fallbackBackPath (replace) when closing the detail", () => {
    const { getByText } = render(
      <PostEntityBrowserPage entityType="news" entity={{ id: "news-1" }} fallbackBackPath="/history/tabs/news" />
    );

    fireEvent.click(getByText("back"));

    expect(mockNavigate).toHaveBeenCalledWith("/history/tabs/news", { replace: true });
  });

  it("uses HOME_PATH when there is no fallbackBackPath", () => {
    const { getByText } = render(<PostEntityBrowserPage entityType="news" entity={{ id: "news-1" }} />);

    fireEvent.click(getByText("back"));

    expect(mockNavigate).toHaveBeenCalledWith("/home", { replace: true });
  });

  it("navigates to the resolved profile path when opening a profile from the detail", () => {
    buildProfileNavigationPath.mockReturnValue("/u/autora");

    const { getByText } = render(<PostEntityBrowserPage entityType="news" entity={{ id: "news-1" }} />);

    fireEvent.click(getByText("open-profile"));

    expect(buildProfileNavigationPath).toHaveBeenCalledWith(
      { handle: "@autora" },
      expect.objectContaining({ currentPath: "/u/tu_redaccion/news/news-1?tab=latest" })
    );
    expect(mockNavigate).toHaveBeenCalledWith("/u/autora");
  });
});