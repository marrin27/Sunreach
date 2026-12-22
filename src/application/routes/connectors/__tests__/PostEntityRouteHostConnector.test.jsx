import { render } from "@testing-library/react";
import PostEntityRouteHost from "../PostEntityRouteHostConnector";

const mockUseParams = jest.fn();
const mockUseSearchParams = jest.fn();

jest.mock("@/application/routing/clientNavigation", () => ({
  useClientParams: () => mockUseParams(),
  useClientSearchParams: () => mockUseSearchParams(),
}));

jest.mock("@/application/routes/PostEntityRoute", () => (props) => (
  <div data-testid="entity-route" data-props={JSON.stringify(props)} />
));
jest.mock("@/application/routes/PostMediaRoute", () => (props) => (
  <div data-testid="media-route" data-props={JSON.stringify(props)} />
));

describe("PostEntityRouteHostConnector", () => {
  beforeEach(() => {
    mockUseParams.mockReturnValue({ ownerSlug: "tu_redaccion", postType: "news", publicId: "news-1" });
    mockUseSearchParams.mockReturnValue(new URLSearchParams("returnTo=%2Fhome"));
  });

  it("renders PostEntityRoute when media=false", () => {
    const { getByTestId } = render(<PostEntityRouteHost scope="u" media={false} />);

    expect(getByTestId("entity-route")).toBeInTheDocument();
  });

  it("renders PostMediaRoute when media=true", () => {
    const { getByTestId } = render(<PostEntityRouteHost scope="u" media />);

    expect(getByTestId("media-route")).toBeInTheDocument();
  });

  it("passes scope, params, and searchParams to the selected route", () => {
    const { getByTestId } = render(<PostEntityRouteHost scope="f" media={false} />);

    const passedProps = JSON.parse(getByTestId("entity-route").dataset.props);
    expect(passedProps.scope).toBe("f");
    expect(passedProps.params).toEqual({ ownerSlug: "tu_redaccion", postType: "news", publicId: "news-1" });
    expect(passedProps.searchParams).toEqual({ returnTo: "/home" });
  });

});