import { fireEvent, render } from "@testing-library/react";
import PostEntityRoute from "../PostEntityRoute";
import { fetchPostRouteDetail } from "@/features/posts/repositories";

jest.mock("@/features/posts/repositories", () => ({
  fetchPostRouteDetail: jest.fn(),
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
    fetchPostRouteDetail.mockReset();
  });

  it("renders nothing while loading", () => {
    fetchPostRouteDetail.mockReturnValue(new Promise(() => {}));

    const { container } = render(
      <PostEntityRoute scope="u" params={{ ownerSlug: "tu_redaccion", postType: "news", publicId: "news-1" }} />
    );

    expect(container).toBeEmptyDOMElement();
  });

  it("renders PostEntityBrowserPage when the entity resolves", async () => {
    fetchPostRouteDetail.mockResolvedValue({ entityType: "news", entity: { id: "news-1" } });

    const { findByTestId } = render(
      <PostEntityRoute scope="u" params={{ ownerSlug: "tu_redaccion", postType: "news", publicId: "news-1" }} />
    );

    expect((await findByTestId("entity-page")).dataset.entityType).toBe("news");
  });

  it("renders NotFoundPage when the entity does not resolve", async () => {
    fetchPostRouteDetail.mockResolvedValue(null);

    const { findByTestId } = render(
      <PostEntityRoute scope="u" params={{ ownerSlug: "tu_redaccion", postType: "news", publicId: "x" }} />
    );

    expect(await findByTestId("not-found")).toBeInTheDocument();
  });

  it("shows a retryable error instead of treating request failures as missing posts", async () => {
    fetchPostRouteDetail.mockRejectedValue(new Error("network error"));

    const { findByRole, findByTestId, findByText } = render(
      <PostEntityRoute scope="u" params={{ ownerSlug: "tu_redaccion", postType: "news", publicId: "news-1" }} />
    );

    expect(await findByRole("alert")).toHaveTextContent("Unable to load this post");
    fetchPostRouteDetail.mockResolvedValue({ entityType: "news", entity: { id: "news-1" } });
    fireEvent.click(await findByText("Try again"));
    expect(await findByTestId("entity-page")).toBeInTheDocument();
  });

  it("renders NotFoundPage for an HTTP 404", async () => {
    fetchPostRouteDetail.mockRejectedValue(Object.assign(new Error("not found"), { status: 404 }));

    const { findByTestId } = render(
      <PostEntityRoute scope="u" params={{ ownerSlug: "tu_redaccion", postType: "news", publicId: "missing" }} />
    );

    expect(await findByTestId("not-found")).toBeInTheDocument();
  });
});