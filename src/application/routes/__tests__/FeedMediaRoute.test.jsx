import { render } from "@testing-library/react";
import FeedMediaRoute from "../FeedMediaRoute";
import { resolveFeedRouteEntity } from "@/features/posts/repositories";

jest.mock("@/features/posts/repositories", () => ({
  resolveFeedRouteEntity: jest.fn(),
}));

jest.mock("@/application/navigation/bridges/post/feedMediaRouteUtils", () => ({
  resolveMediaSelection: jest.fn(),
}));

jest.mock("../FeedMediaBrowserPage", () => (props) => (
  <div data-testid="media-page" data-return-path={props.returnPath} />
));

jest.mock("@/interfaces/NotFound", () => () => <div data-testid="not-found" />);

const { resolveMediaSelection } = jest.requireMock("@/application/navigation/bridges/post/feedMediaRouteUtils");

describe("FeedMediaRoute", () => {
  beforeEach(() => {
    resolveFeedRouteEntity.mockReset();
    resolveMediaSelection.mockReset();
  });

  it("renders NotFoundPage when the entity does not exist", () => {
    resolveFeedRouteEntity.mockReturnValue(null);

    const { getByTestId } = render(
      <FeedMediaRoute scope="u" params={{ ownerSlug: "tu_redaccion", feedType: "news", publicId: "news-1", mediaId: "m1" }} />
    );

    expect(getByTestId("not-found")).toBeInTheDocument();
  });

  it("renders NotFoundPage when there is no selectable media", () => {
    resolveFeedRouteEntity.mockReturnValue({ entityType: "news", entity: { id: "news-1" } });
    resolveMediaSelection.mockReturnValue({ mediaItems: [], activeIndex: -1 });

    const { getByTestId } = render(
      <FeedMediaRoute scope="u" params={{ ownerSlug: "tu_redaccion", feedType: "news", publicId: "news-1", mediaId: "m1" }} />
    );

    expect(getByTestId("not-found")).toBeInTheDocument();
  });

  it("resolves returnPath from nonMediaReturnTo/returnTo in the query", () => {
    resolveFeedRouteEntity.mockReturnValue({ entityType: "news", entity: { id: "news-1" } });
    resolveMediaSelection.mockReturnValue({ mediaItems: [{ id: "m1" }], activeIndex: 0 });

    const { getByTestId } = render(
      <FeedMediaRoute
        scope="u"
        params={{ ownerSlug: "tu_redaccion", feedType: "news", publicId: "news-1", mediaId: "m1" }}
        searchParams={{ returnTo: "/home" }}
      />
    );

    expect(getByTestId("media-page").dataset.returnPath).toBe("/home");
  });
});