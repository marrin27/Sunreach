import httpClient, { getApiBaseUrl, getApiMode, isMockApiMode } from "../httpClient";

describe("httpClient", () => {
  const originalEnv = process.env;

  beforeEach(() => {
    process.env = { ...originalEnv };
    localStorage.clear();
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
    localStorage.setItem("token", "token-123");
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
    localStorage.setItem("token", "token-123");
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
});
