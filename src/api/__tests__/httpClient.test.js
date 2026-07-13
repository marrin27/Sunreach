import httpClient, { getApiBaseUrl, getApiMode, isMockApiMode } from "../httpClient";
import { persistClientAuthSession } from "@/application/auth/authSession";

describe("httpClient", () => {
  const originalEnv = process.env;

  beforeEach(() => {
    process.env = { ...originalEnv };
    localStorage.clear();
    sessionStorage.clear();
    global.fetch = jest.fn();
  });

  afterEach(() => {
    process.env = originalEnv;
    jest.restoreAllMocks();
  });

  it("defaults to mock mode and the local API URL", () => {
    delete process.env.NEXT_PUBLIC_API_MODE;
    delete process.env.REACT_APP_API_MODE;
    delete process.env.API_MODE;
    delete process.env.NEXT_PUBLIC_API_URL;
    delete process.env.REACT_APP_API_URL;

    expect(getApiMode()).toBe("mock");
    expect(isMockApiMode()).toBe(true);
    expect(getApiBaseUrl()).toBe("http://localhost:8000/api/v1");
  });

  it("uses public API configuration when provided", () => {
    process.env.NEXT_PUBLIC_API_MODE = "real";
    process.env.NEXT_PUBLIC_API_URL = "https://api.example.test/v1";

    expect(getApiMode()).toBe("real");
    expect(isMockApiMode()).toBe(false);
    expect(getApiBaseUrl()).toBe("https://api.example.test/v1");
  });

  it("sends JSON requests with bearer auth and parses JSON responses", async () => {
    process.env.NEXT_PUBLIC_API_URL = "https://api.example.test/v1";
    persistClientAuthSession({ accessToken: "token-123" });
    global.fetch.mockResolvedValue({
      ok: true,
      headers: {
        get: (header) => (header === "content-type" ? "application/json" : null),
      },
      json: async () => ({ ok: true }),
    });

    const data = await httpClient.post("/news", { text: "Hola" });

    expect(data).toEqual({ ok: true });
    expect(global.fetch).toHaveBeenCalledWith(
      "https://api.example.test/v1/news",
      expect.objectContaining({
        method: "POST",
        body: JSON.stringify({ text: "Hola" }),
      })
    );

    const [, config] = global.fetch.mock.calls[0];
    expect(config.headers.get("Authorization")).toBe("Bearer token-123");
    expect(config.headers.get("Content-Type")).toBe("application/json");
  });

  it("can skip bearer auth for public endpoints", async () => {
    process.env.NEXT_PUBLIC_API_URL = "https://api.example.test/v1";
    persistClientAuthSession({ accessToken: "token-123" });
    global.fetch.mockResolvedValue({
      ok: true,
      headers: {
        get: (header) => (header === "content-type" ? "application/json" : null),
      },
      json: async () => ({ ok: true }),
    });

    await httpClient.post("/auth/login", { identifier: "@user", password: "password1" }, { auth: false });

    const [, config] = global.fetch.mock.calls[0];
    expect(config.headers.has("Authorization")).toBe(false);
  });

  it("refreshes the access token and retries an authenticated request on 401", async () => {
    process.env.NEXT_PUBLIC_API_URL = "https://api.example.test/v1";
    persistClientAuthSession({ accessToken: "expired-token", refreshToken: "refresh-token" });
    global.fetch
      .mockResolvedValueOnce({
        ok: false,
        status: 401,
        headers: {
          get: (header) => (header === "content-type" ? "application/json" : null),
        },
        json: async () => ({ detail: "expired" }),
      })
      .mockResolvedValueOnce({
        ok: true,
        status: 200,
        headers: {
          get: (header) => (header === "content-type" ? "application/json" : null),
        },
        json: async () => ({
          accessToken: "new-token",
          refreshToken: "new-refresh-token",
          tokenType: "bearer",
          expiresIn: 900,
          refreshExpiresIn: 2592000,
        }),
      })
      .mockResolvedValueOnce({
        ok: true,
        status: 200,
        headers: {
          get: (header) => (header === "content-type" ? "application/json" : null),
        },
        json: async () => ({ ok: true }),
      });

    const data = await httpClient.get("/auth/me");

    expect(data).toEqual({ ok: true });
    expect(global.fetch).toHaveBeenCalledTimes(3);
    expect(global.fetch.mock.calls[1][0]).toBe("https://api.example.test/v1/auth/refresh");
    expect(global.fetch.mock.calls[1][1].body).toBe(JSON.stringify({ refreshToken: "refresh-token" }));
    expect(global.fetch.mock.calls[2][1].headers.get("Authorization")).toBe("Bearer new-token");
    expect(localStorage.getItem("token")).toBeNull();
    expect(localStorage.getItem("app_refresh_token")).toBeNull();
  });
});
