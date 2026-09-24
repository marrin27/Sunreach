import { fireEvent, render } from "@testing-library/react";
import FeedMediaBrowserPage from "../FeedMediaBrowserPage";

const mockNavigate = jest.fn();
let mockLocation = { pathname: "/u/tu_redaccion/news/news-1/photo/m1", search: "" };

jest.mock("@/application/routing/clientNavigation", () => ({
  useClientNavigate: () => mockNavigate,
  useClientLocation: () => ({ ...mockLocation, state: null }),
}));

jest.mock("@/application/appShell/BrowserRouteHost", () => ({ children }) => <div>{children}</div>);

jest.mock("@/application/navigation/bridges/profile/profileNavigation", () => ({
  buildProfileNavigationPath: jest.fn(() => null),
}));

jest.mock("@/components/posts/media/FeedMediaViewer", () => ({
  FeedMediaViewer: (props) => (
    <div>
      <button onClick={props.onClose}>close</button>
      <button onClick={props.onNext}>next</button>
      <span data-testid="active-index">{props.activeIndex}</span>
    </div>
  ),
}));

jest.mock("@/components/posts/news/NewsDetailPanel", () => () => null);
jest.mock("@/components/posts/opinion/detailPanel/OpinionDetailPanel", () => () => null);

const mediaItems = [{ id: "m1" }, { id: "m2" }];

describe("FeedMediaBrowserPage", () => {
  beforeEach(() => {
    mockNavigate.mockClear();
    mockLocation = { pathname: "/u/tu_redaccion/news/news-1/photo/m1", search: "" };
  });

  it("closes the viewer by navigating to returnPath (replace)", () => {
    const { getByText } = render(
      <FeedMediaBrowserPage
        entityType="news"
        entity={{ id: "news-1" }}
        mediaItems={mediaItems}
        initialActiveIndex={0}
        returnPath="/u/tu_redaccion/news/news-1"
      />
    );

    fireEvent.click(getByText("close"));

    expect(mockNavigate).toHaveBeenCalledWith("/u/tu_redaccion/news/news-1", { replace: true });
  });

  it("uses HOME_PATH as the default returnPath when closing", () => {
    const { getByText } = render(
      <FeedMediaBrowserPage entityType="news" entity={{ id: "news-1" }} mediaItems={mediaItems} initialActiveIndex={0} />
    );

    fireEvent.click(getByText("close"));

    expect(mockNavigate).toHaveBeenCalledWith("/home", { replace: true });
  });

  it("advances to the next viewer item", () => {
    const { getByText, getByTestId } = render(
      <FeedMediaBrowserPage
        entityType="news"
        entity={{ id: "news-1" }}
        mediaItems={mediaItems}
        initialActiveIndex={0}
        returnPath="/u/tu_redaccion/news/news-1"
      />
    );

    fireEvent.click(getByText("next"));

    expect(getByTestId("active-index").textContent).toBe("1");
  });
});