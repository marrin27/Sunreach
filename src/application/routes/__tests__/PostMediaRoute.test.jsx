import { render } from "@testing-library/react";
import PostMediaRoute from "../PostMediaRoute";
import { resolvePostRouteEntity } from "@/features/posts/repositories";

jest.mock("@/features/posts/repositories", () => ({
  resolvePostRouteEntity: jest.fn(),
}));

jest.mock("@/application/navigation/bridges/post/postMediaRouteUtils", () => ({
  resolveMediaSelection: jest.fn(),
}));

jest.mock("../PostMediaBrowserPage", () => (props) => (
  <div data-testid="media-page" data-return-path={props.returnPath} />
));

jest.mock("@/interfaces/NotFound", () => () => <div data-testid="not-found" />);

const { resolveMediaSelection } = jest.requireMock("@/application/navigation/bridges/post/postMediaRouteUtils");

describe("PostMediaRoute", () => {
  beforeEach(() => {
    resolvePostRouteEntity.mockReset();
    resolveMediaSelection.mockReset();
  });

  it("renders NotFoundPage when the entity does not exist", () => {
    resolvePostRouteEntity.mockReturnValue(null);

    const { getByTestId } = render(
      <PostMediaRoute scope="u" params={{ ownerSlug: "tu_redaccion", postType: "news", publicId: "news-1", mediaId: "m1" }} />
    );

    expect(getByTestId("not-found")).toBeInTheDocument();
  });

  it("renders NotFoundPage when there is no selectable media", () => {
    resolvePostRouteEntity.mockReturnValue({ entityType: "news", entity: { id: "news-1" } });
    resolveMediaSelection.mockReturnValue({ mediaItems: [], activeIndex: -1 });

    const { getByTestId } = render(
      <PostMediaRoute scope="u" params={{ ownerSlug: "tu_redaccion", postType: "news", publicId: "news-1", mediaId: "m1" }} />
    );

    expect(getByTestId("not-found")).toBeInTheDocument();
  });

  it("resolves returnPath from nonMediaReturnTo/returnTo in the query", () => {
    resolvePostRouteEntity.mockReturnValue({ entityType: "news", entity: { id: "news-1" } });
    resolveMediaSelection.mockReturnValue({ mediaItems: [{ id: "m1" }], activeIndex: 0 });

    const { getByTestId } = render(
      <PostMediaRoute
        scope="u"
        params={{ ownerSlug: "tu_redaccion", postType: "news", publicId: "news-1", mediaId: "m1" }}
        searchParams={{ returnTo: "/home" }}
      />
    );

    expect(getByTestId("media-page").dataset.returnPath).toBe("/home");
  });
});