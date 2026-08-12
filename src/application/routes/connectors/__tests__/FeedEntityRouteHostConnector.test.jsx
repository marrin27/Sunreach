import { render } from "@testing-library/react";
import FeedEntityRouteHost from "../FeedEntityRouteHostConnector";

const mockUseParams = jest.fn();
const mockUseSearchParams = jest.fn();

jest.mock("@/application/routing/clientNavigation", () => ({
  useClientParams: () => mockUseParams(),
  useClientSearchParams: () => mockUseSearchParams(),
}));

jest.mock("@/application/routes/FeedEntityRoute", () => (props) => (
  <div data-testid="entity-route" data-props={JSON.stringify(props)} />
));
jest.mock("@/application/routes/FeedMediaRoute", () => (props) => (
  <div data-testid="media-route" data-props={JSON.stringify(props)} />
));

describe("FeedEntityRouteHostConnector", () => {
  beforeEach(() => {
    mockUseParams.mockReturnValue({ ownerSlug: "tu_redaccion", feedType: "news", publicId: "news-1" });
    mockUseSearchParams.mockReturnValue(new URLSearchParams("returnTo=%2Fhome"));  });

  it("renders FeedEntityRoute when media=false", () => {
    const { getByTestId } = render(<FeedEntityRouteHost scope="u" media={false} />);

    expect(getByTestId("entity-route")).toBeInTheDocument();
  });

  it("renders FeedMediaRoute when media=true", () => {
    const { getByTestId } = render(<FeedEntityRouteHost scope="u" media />);

    expect(getByTestId("media-route")).toBeInTheDocument();
  });

  it("passes scope, params, and searchParams to the selected route", () => {
    const { getByTestId } = render(<FeedEntityRouteHost scope="f" media={false} />);

    const passedProps = JSON.parse(getByTestId("entity-route").dataset.props);
    expect(passedProps.scope).toBe("f");
    expect(passedProps.params).toEqual({ ownerSlug: "tu_redaccion", feedType: "news", publicId: "news-1" });
    expect(passedProps.searchParams).toEqual({ returnTo: "/home" });
  });
});