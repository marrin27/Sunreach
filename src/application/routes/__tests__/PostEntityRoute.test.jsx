import { render } from "@testing-library/react";
import PostEntityRoute from "../PostEntityRoute";
import { fetchFeedRouteDetail } from "@/features/posts/repositories";

jest.mock("@/features/posts/repositories", () => ({
  fetchFeedRouteDetail: jest.fn(),
}));

jest.mock("@/application/routing/clientNavigation", () => ({
  useClientSearchParams: () => new URLSearchParams(),
}));

jest.mock("../PostEntityBrowserPage", () => (props) => (
  <div data-testid="entity-page" data-entity-type={props.entityType} />
));

jest.mock("@/interfaces/NotFound", () => () => <div data-testid="not-found" />);

describe("PostEntityRoute compatibility", () => {
  beforeEach(() => {
    fetchFeedRouteDetail.mockReset();
  });

  it("renders nothing while loading", () => {
    fetchFeedRouteDetail.mockReturnValue(new Promise(() => {}));

    const { container } = render(
      <PostEntityRoute scope="u" params={{ ownerSlug: "tu_redaccion", feedType: "news", publicId: "news-1" }} />
    );

    expect(container).toBeEmptyDOMElement();
  });

  it("renders PostEntityBrowserPage when the entity resolves", async () => {
    fetchFeedRouteDetail.mockResolvedValue({ entityType: "news", entity: { id: "news-1" } });

    const { findByTestId } = render(
      <PostEntityRoute scope="u" params={{ ownerSlug: "tu_redaccion", feedType: "news", publicId: "news-1" }} />
    );

    expect((await findByTestId("entity-page")).dataset.entityType).toBe("news");
  });

  it("renders NotFoundPage when the entity does not resolve", async () => {
    fetchFeedRouteDetail.mockResolvedValue(null);

    const { findByTestId } = render(
      <PostEntityRoute scope="u" params={{ ownerSlug: "tu_redaccion", feedType: "news", publicId: "x" }} />
    );

    expect(await findByTestId("not-found")).toBeInTheDocument();
  });

  it("renders NotFoundPage when the request fails", async () => {
    fetchFeedRouteDetail.mockRejectedValue(new Error("network error"));

    const { findByTestId } = render(
      <PostEntityRoute scope="u" params={{ ownerSlug: "tu_redaccion", feedType: "news", publicId: "news-1" }} />
    );

    expect(await findByTestId("not-found")).toBeInTheDocument();
  });
});