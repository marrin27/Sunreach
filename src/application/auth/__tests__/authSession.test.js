import { getEnv } from "@/config/env";
import {
  clearClientAuthSession,
  hasClientAuthSession,
  persistClientAuthSession,
  readClientAccessToken,
  readClientRefreshToken,
} from "../authSession";

describe("authSession hardening", () => {
  beforeEach(() => {
    clearClientAuthSession();
    localStorage.clear();
    sessionStorage.clear();
    document.cookie = "";
  });

  afterEach(() => {
    clearClientAuthSession();
  });

  it("keeps auth tokens in memory instead of browser storage or cookies", () => {
    persistClientAuthSession({ accessToken: "access-token", refreshToken: "refresh-token" }, { remember: true });

    expect(readClientAccessToken()).toBe("access-token");
    expect(readClientRefreshToken()).toBe("refresh-token");
    expect(hasClientAuthSession()).toBe(true);
    expect(localStorage.getItem("token")).toBeNull();
    expect(sessionStorage.getItem("token")).toBeNull();
    expect(localStorage.getItem("app_refresh_token")).toBeNull();
    expect(sessionStorage.getItem("app_refresh_token")).toBeNull();
    expect(document.cookie).not.toContain("app_token=");
  });
});

describe("env guard", () => {
  const originalEnv = process.env;

  beforeEach(() => {
    process.env = { ...originalEnv };
    delete process.env.API_KEY;
  });

  afterEach(() => {
    process.env = originalEnv;
  });

  it("does not expose non-whitelisted environment variables to the client bundle", () => {
    process.env.API_KEY = "super-secret";

    expect(getEnv("API_KEY", null)).toBeNull();
    expect(getEnv("VITE_API_URL", "fallback")).toBe("fallback");
  });
});
