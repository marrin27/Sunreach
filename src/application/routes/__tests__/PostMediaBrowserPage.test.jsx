import { fireEvent, render } from "@testing-library/react";
import PostMediaBrowserPage from "../PostMediaBrowserPage";

const mockNavigate = jest.fn();
let mockLocation = { pathname: "/u/tu_redaccion/news/news-1/photo/m1", search: "", state: null };

jest.mock("@/application/routing/clientNavigation", () => ({
  useClientNavigate: () => mockNavigate,
  useClientLocation: () => ({ ...mockLocation }),
}));

jest.mock("@/application/appShell/BrowserRouteHost", () => ({ children }) => <div>{children}</div>);
jest.mock("@/application/navigation/bridges/profile/profileNavigation", () => ({
  buildProfileNavigationPath: jest.fn(() => null),
}));

jest.mock("@/components/posts/media/PostMediaViewer", () => ({
  PostMediaViewer: (props) => (
    <div data-testid="media-viewer">
      <button onClick={props.onClose}>close</button>
      <button onClick={props.onNext}>next</button>
      <button onClick={props.onToggleComments}>toggle-column</button>
      <button onClick={() => props.onSelectMedia({ id: "m2" })}>select-m2</button>
      <span data-testid="active-index">{props.activeIndex}</span>
      <span data-testid="column-visible">{String(props.showComments)}</span>
    </div>
  ),
}));

jest.mock("@/components/posts/news/NewsDetailPanel", () => () => null);
jest.mock("@/components/posts/opinion/detailPanel/OpinionDetailPanel", () => () => null);

const mediaItems = [{ id: "m1" }, { id: "m2" }];

describe("PostMediaBrowserPage", () => {
  beforeEach(() => {
    mockNavigate.mockClear();
    mockLocation = { pathname: "/u/tu_redaccion/news/news-1/photo/m1", search: "", state: null };
  });

  it("closes the viewer by navigating to returnPath (replace)", () => {
    const { getByText } = render(
      <PostMediaBrowserPage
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
      <PostMediaBrowserPage entityType="news" entity={{ id: "news-1" }} mediaItems={mediaItems} initialActiveIndex={0} />
    );

    fireEvent.click(getByText("close"));

    expect(mockNavigate).toHaveBeenCalledWith("/home", { replace: true });
  });

  it("advances to the next viewer item", () => {
    const { getByText, getByTestId } = render(
      <PostMediaBrowserPage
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

  it("preserves the visible detail column when navigating to another media item", () => {
    mockLocation = {
      pathname: "/u/tu_redaccion/news/news-1/photo/m1",
      search: "?returnTo=%2Fhome&showComments=1",
    };

    const { getByText, getByTestId } = render(
      <PostMediaBrowserPage
        entityType="news"
        entity={{ id: "news-1" }}
        mediaItems={mediaItems}
        initialActiveIndex={0}
        returnPath="/u/tu_redaccion/news/news-1"
        search="returnTo=%2Fhome&showComments=1"
      />
    );

    expect(getByTestId("column-visible").textContent).toBe("true");
    fireEvent.click(getByText("select-m2"));

    expect(mockNavigate).toHaveBeenCalledWith(
      "/u/tu_redaccion/news/news-1/photo/m2?returnTo=%2Fhome&showComments=1",
      { replace: true }
    );
  });

  it("stores detail-column visibility in the media route query", () => {
    mockLocation = { pathname: "/u/tu_redaccion/news/news-1/photo/m1", search: "?returnTo=%2Fhome" };
    const { getByText, getByTestId } = render(
      <PostMediaBrowserPage
        entityType="news"
        entity={{ id: "news-1" }}
        mediaItems={mediaItems}
        initialActiveIndex={0}
        returnPath="/u/tu_redaccion/news/news-1"
        search="returnTo=%2Fhome"
      />
    );

    fireEvent.click(getByText("toggle-column"));

    expect(getByTestId("column-visible").textContent).toBe("true");
    expect(mockNavigate).toHaveBeenCalledWith(
      "/u/tu_redaccion/news/news-1/photo/m1?returnTo=%2Fhome&showComments=1",
      { replace: true }
    );
  });

  it("removes the visibility query when the detail column is hidden", () => {
    mockLocation = {
      pathname: "/u/tu_redaccion/news/news-1/photo/m1",
      search: "?returnTo=%2Fhome&showComments=1",
    };
    const { getByText, getByTestId } = render(
      <PostMediaBrowserPage
        entityType="news"
        entity={{ id: "news-1" }}
        mediaItems={mediaItems}
        initialActiveIndex={0}
        returnPath="/u/tu_redaccion/news/news-1"
        search="returnTo=%2Fhome&showComments=1"
      />
    );

    fireEvent.click(getByText("toggle-column"));

    expect(getByTestId("column-visible").textContent).toBe("false");
    expect(mockNavigate).toHaveBeenCalledWith(
      "/u/tu_redaccion/news/news-1/photo/m1?returnTo=%2Fhome",
      { replace: true }
    );
  });
});