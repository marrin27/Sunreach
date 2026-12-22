import { renderHook } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import {
  useClientLocation,
  useClientNavigate,
  useClientParams,
  useClientSearchParams,
} from "../clientNavigation";

const wrapper = ({ children }) => (
  <MemoryRouter initialEntries={["/home?tab=latest"]}>
    {children}
  </MemoryRouter>
);

describe("useClientLocation", () => {
  it("returns current pathname", () => {
    const { result } = renderHook(() => useClientLocation(), { wrapper });
    expect(result.current.pathname).toBe("/home");
  });

  it("returns current search string", () => {
    const { result } = renderHook(() => useClientLocation(), { wrapper });
    expect(result.current.search).toBe("?tab=latest");
  });

  it("returns null state when no state", () => {
    const { result } = renderHook(() => useClientLocation(), { wrapper });
    expect(result.current.state).toBeNull();
  });

  it("defaults pathname to / when empty", () => {
    const emptyWrapper = ({ children }) => (
      <MemoryRouter initialEntries={[""]}>{children}</MemoryRouter>
    );
    const { result } = renderHook(() => useClientLocation(), { wrapper: emptyWrapper });
    expect(result.current.pathname).toBe("/");
  });
});

describe("useClientNavigate", () => {
  it("returns a function", () => {
    const { result } = renderHook(() => useClientNavigate(), { wrapper });
    expect(typeof result.current).toBe("function");
  });

  it("handles number targets (back navigation)", () => {
    const { result } = renderHook(() => useClientNavigate(), { wrapper });
    expect(() => result.current(-1)).not.toThrow();
  });

  it("handles string targets", () => {
    const { result } = renderHook(() => useClientNavigate(), { wrapper });
    expect(() => result.current("/explore")).not.toThrow();
  });

  it("does not navigate for empty target", () => {
    const { result } = renderHook(() => useClientNavigate(), { wrapper });
    expect(() => result.current("")).not.toThrow();
  });
});

describe("useClientParams", () => {
  it("returns route params", () => {
    const paramsWrapper = ({ children }) => (
      <MemoryRouter initialEntries={["/u/testuser/news/news-1"]}>
        {children}
      </MemoryRouter>
    );
    const { result } = renderHook(() => useClientParams(), { wrapper: paramsWrapper });
    expect(result.current).toBeDefined();
  });
});

describe("useClientSearchParams", () => {
  it("returns URLSearchParams instance", () => {
    const { result } = renderHook(() => useClientSearchParams(), { wrapper });
    expect(result.current).toBeInstanceOf(URLSearchParams);
  });

  it("can read search params", () => {
    const { result } = renderHook(() => useClientSearchParams(), { wrapper });
    expect(result.current.get("tab")).toBe("latest");
  });
});
