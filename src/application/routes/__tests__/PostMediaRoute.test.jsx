import { render } from "@testing-library/react";
import PostMediaRoute from "../PostMediaRoute";
import { fetchPostRouteDetail } from "@/features/posts/repositories";

jest.mock("@/features/posts/repositories", () => ({
  fetchPostRouteDetail: jest.fn(),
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
    fetchPostRouteDetail.mockReset();
    resolveMediaSelection.mockReset();
  });

  it("renders NotFoundPage when the entity does not exist", async () => {
    fetchPostRouteDetail.mockResolvedValue(null);

    const { findByTestId } = render(
      <PostMediaRoute scope="u" params={{ ownerSlug: "tu_redaccion", postType: "news", publicId: "news-1", mediaId: "m1" }} />
    );

    expect(await findByTestId("not-found")).toBeInTheDocument();
  });

  it("renders NotFoundPage when there is no selectable media", async () => {
    fetchPostRouteDetail.mockResolvedValue({ entityType: "news", entity: { id: "news-1" } });
    resolveMediaSelection.mockReturnValue({ mediaItems: [], activeIndex: -1 });

    const { findByTestId } = render(
      <PostMediaRoute scope="u" params={{ ownerSlug: "tu_redaccion", postType: "news", publicId: "news-1", mediaId: "m1" }} />
    );

    expect(await findByTestId("not-found")).toBeInTheDocument();
  });

  it("loads the post through the route detail repository and resolves returnPath", async () => {
    const resolved = { entityType: "news", entity: { id: "news-1" } };
    fetchPostRouteDetail.mockResolvedValue(resolved);
    resolveMediaSelection.mockReturnValue({ mediaItems: [{ id: "m1" }], activeIndex: 0 });

    const { findByTestId } = render(
      <PostMediaRoute
        scope="u"
        params={{ ownerSlug: "tu_redaccion", postType: "news", publicId: "news-1", mediaId: "m1" }}
        searchParams={{ returnTo: "/home" }}
      />
    );

    const mediaPage = await findByTestId("media-page");
    expect(fetchPostRouteDetail).toHaveBeenCalledWith({
      scope: "u",
      ownerSlug: "tu_redaccion",
      postType: "news",
      publicId: "news-1",
    });
    expect(resolveMediaSelection).toHaveBeenCalledWith({
      entityType: "news",
      entity: resolved.entity,
      mediaId: "m1",
    });
    expect(mediaPage.dataset.returnPath).toBe("/home");
  });

  it("renders NotFoundPage when the detail request rejects", async () => {
    fetchPostRouteDetail.mockRejectedValue(new Error("network error"));
    const warn = jest.spyOn(console, "warn").mockImplementation(() => {});

    const { findByTestId } = render(
      <PostMediaRoute
        scope="u"
        params={{ ownerSlug: "tu_redaccion", postType: "news", publicId: "news-1", mediaId: "m1" }}
      />
    );

    expect(await findByTestId("not-found")).toBeInTheDocument();
    expect(warn).toHaveBeenCalledWith(
      "Post media route load failed; rendering not-found",
      expect.any(Error)
    );
    warn.mockRestore();
  });
});