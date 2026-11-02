import { render, screen } from "@testing-library/react";
import MockDataIndicator, { resolveMockDomainForPath } from "../MockDataIndicator";
import { isMockApiMode } from "@/api/httpClient";

jest.mock("@/api/httpClient", () => ({
  isMockApiMode: jest.fn(),
}));

describe("MockDataIndicator", () => {
  beforeEach(() => {
    isMockApiMode.mockReset();
  });

  it("shows on every interface when global API mode is mock", () => {
    isMockApiMode.mockReturnValue(true);

    render(<MockDataIndicator pathname="/home" />);

    const indicator = screen.getByRole("status", {
      name: "This interface uses mock data",
    });
    expect(indicator).toHaveTextContent("MOCK DATA");
  });

  it("shows when the current route belongs to a mocked API domain", () => {
    isMockApiMode.mockImplementation((domain) => domain === "explore");

    render(<MockDataIndicator pathname="/explore/trend/trend-1" />);

    expect(screen.getByText("MOCK DATA")).toBeInTheDocument();
  });

  it("shows on the locally configured Settings interface", () => {
    isMockApiMode.mockReturnValue(false);

    render(<MockDataIndicator pathname="/settings/privacy" />);

    expect(screen.getByText("MOCK DATA")).toBeInTheDocument();
  });

  it("does not show when the current interface uses the real API", () => {
    isMockApiMode.mockReturnValue(false);

    const { container } = render(<MockDataIndicator pathname="/home" />);

    expect(container).toBeEmptyDOMElement();
  });

  it.each([
    ["/following", "following"],
    ["/history/liked", "history"],
    ["/notifications/mentions", "notifications"],
    ["/lists/list-1", "lists"],
    ["/explore/search", "search"],
    ["/forums/search", "search"],
    ["/explore/trend/trend-1", "explore"],
    ["/home", null],
  ])("maps %s to mock domain %s", (pathname, expectedDomain) => {
    expect(resolveMockDomainForPath(pathname)).toBe(expectedDomain);
  });
});
