import { render } from "@testing-library/react";
import FeedEntityRoute from "../FeedEntityRoute";
import { fetchFeedRouteDetail } from "@/features/feeds/repositories";

jest.mock("@/features/feeds/repositories", () => ({
  fetchFeedRouteDetail: jest.fn(),
}));

jest.mock("@/application/routing/clientNavigation", () => ({
  useClientSearchParams: () => new URLSearchParams(),
}));

jest.mock("../FeedEntityBrowserPage", () => (props) => (
  <div data-testid="entity-page" data-entity-type={props.entityType} />
));

jest.mock("@/interfaces/NotFound", () => () => <div data-testid="not-found" />);

describe("FeedEntityRoute post-entity compatibility", () => {
  beforeEach(() => {
    fetchFeedRouteDetail.mockReset();
  });

  it("renders nothing while loading", () => {
    fetchFeedRouteDetail.mockReturnValue(new Promise(() => {}));

    const { container } = render(
      <FeedEntityRoute scope="u" params={{ ownerSlug: "tu_redaccion", feedType: "news", publicId: "news-1" }} />
    );

    expect(container).toBeEmptyDOMElement();
  });

  it("renders FeedEntityBrowserPage when the entity resolves", async () => {
    fetchFeedRouteDetail.mockResolvedValue({ entityType: "news", entity: { id: "news-1" } });

    const { findByTestId } = render(
      <FeedEntityRoute scope="u" params={{ ownerSlug: "tu_redaccion", feedType: "news", publicId: "news-1" }} />
    );

    expect((await findByTestId("entity-page")).dataset.entityType).toBe("news");
  });

  it("renders NotFoundPage when the entity does not resolve", async () => {
    fetchFeedRouteDetail.mockResolvedValue(null);

    const { findByTestId } = render(
      <FeedEntityRoute scope="u" params={{ ownerSlug: "tu_redaccion", feedType: "news", publicId: "x" }} />
    );

    expect(await findByTestId("not-found")).toBeInTheDocument();
  });

  it("renders NotFoundPage when the request fails", async () => {
    fetchFeedRouteDetail.mockRejectedValue(new Error("network error"));

    const { findByTestId } = render(
      <FeedEntityRoute scope="u" params={{ ownerSlug: "tu_redaccion", feedType: "news", publicId: "news-1" }} />
    );

    expect(await findByTestId("not-found")).toBeInTheDocument();
  });
});