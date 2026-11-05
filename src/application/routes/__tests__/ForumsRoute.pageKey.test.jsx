import { render } from "@testing-library/react";
import { ForumsViewRouteView } from "../ForumsRoute";

const mockScopedRoute = jest.fn();

jest.mock("@/application/state/DynamicScopedViewRoute", () => ({
  __esModule: true,
  default: (props) => {
    mockScopedRoute(props);
    return null;
  },
}));

jest.mock("@/application/state/usePageMemory", () => ({
  __esModule: true,
  default: () => ({ memory: { activeForumId: "stale-forum" } }),
}));

jest.mock("@/features/forums/repositories", () => ({
  getForumByRouteOrId: (id) =>
    id === "known-forum" ? { id: "known-forum", routeId: "known-forum" } : null,
}));

jest.mock("@/interfaces/Forums", () => ({ __esModule: true, default: () => null }));

describe("ForumsViewRouteView page memory key", () => {
  beforeEach(() => {
    mockScopedRoute.mockClear();
  });

  const renderRoute = (props) => {
    render(<ForumsViewRouteView {...props} />);
    return mockScopedRoute.mock.calls[0][0];
  };

  it("keeps the shared memory key on overview routes", () => {
    const scopedProps = renderRoute({ pathname: "/forums" });

    expect(scopedProps.pageKey).toBe("forums");
  });

  it("does not reopen a remembered forum on overview routes", () => {
    const scopedProps = renderRoute({ pathname: "/forums" });

    expect(scopedProps.scope.initialActiveForumId).toBeNull();
  });

  it("gives a forum detail its own memory key", () => {
    const scopedProps = renderRoute({ pathname: "/f/known-forum", forumId: "known-forum" });

    expect(scopedProps.pageKey).toMatch(/^forums:detail:known-forum:/);
    expect(scopedProps.pageKey).toBe(scopedProps.scope.routeKey);
  });

  it("falls back to the overview key when the forum does not exist", () => {
    const scopedProps = renderRoute({ pathname: "/f/unknown", forumId: "unknown-forum" });

    expect(scopedProps.pageKey).toBe("forums");
  });
});
