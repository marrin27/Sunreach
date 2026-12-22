import {
  clearClientAuthSession,
  hasClientAuthSession,
  persistClientAuthSession,
  readClientAccessToken,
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
    persistClientAuthSession({ accessToken: "access-token", refreshToken: "refresh-token" });

    expect(readClientAccessToken()).toBe("access-token");
    expect(hasClientAuthSession()).toBe(true);
    expect(localStorage.getItem("token")).toBeNull();
    expect(sessionStorage.getItem("token")).toBeNull();
    expect(localStorage.getItem("app_refresh_token")).toBeNull();
    expect(sessionStorage.getItem("app_refresh_token")).toBeNull();
    expect(document.cookie).not.toContain("app_token=");
  });
});