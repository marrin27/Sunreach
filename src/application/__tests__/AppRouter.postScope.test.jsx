import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import AppRouter from "../AppRouter";

jest.mock("@/application/routes/connectors/PostEntityRouteHostConnector", () => {
  const React = require("react");
  const { useParams: useRouteParams } = require("react-router-dom");

  return {
    __esModule: true,
    default: function PostEntityRouteHostMock({ scope, media = false }) {
      const params = useRouteParams();
      return React.createElement("output", {
        "data-testid": "post-route",
        "data-scope": scope,
        "data-media": String(media),
        "data-owner": params.ownerSlug,
        "data-public-id": params.publicId,
      });
    },
  };
});

jest.mock("@/application/appShell/AppShellLayout", () => {
  const React = require("react");
  const { Outlet } = require("react-router-dom");

  return {
    __esModule: true,
    default: () => React.createElement(Outlet),
  };
});

jest.mock("@/application/appShell/BrowserRouteHost", () => ({
  __esModule: true,
  default: ({ children }) => children,
}));

jest.mock("@/application/appShell/MockDataIndicator", () => ({
  __esModule: true,
  default: () => null,
}));

jest.mock("@/application/AppBootSplash", () => ({
  __esModule: true,
  default: () => null,
}));

describe("AppRouter post scope routes", () => {
  it.each([
    ["/u/reader/news/post-1", "u", false, "reader", "post-1"],
    ["/f/international+affairs/news/post-2", "f", false, "international+affairs", "post-2"],
    ["/u/reader/news/post-1/photo/media-1", "u", true, "reader", "post-1"],
    ["/f/international+affairs/news/post-2/photo/media-2", "f", true, "international+affairs", "post-2"],
  ])("routes %s to the matching post scope", async (path, expectedScope, media, owner, publicId) => {
    render(
      <MemoryRouter initialEntries={[path]}>
        <AppRouter />
      </MemoryRouter>
    );

    const route = await screen.findByTestId("post-route");
    expect(route).toHaveAttribute("data-scope", expectedScope);
    expect(route).toHaveAttribute("data-media", String(media));
    expect(route).toHaveAttribute("data-owner", owner);
    expect(route).toHaveAttribute("data-public-id", publicId);
  });
});
