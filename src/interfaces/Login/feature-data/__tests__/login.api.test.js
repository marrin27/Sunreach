import http from "@/api/httpClient";
import { loginRequest } from "../login.api";

jest.mock("@/api/httpClient", () => ({
  __esModule: true,
  default: {
    post: jest.fn(),
  },
}));

describe("loginRequest", () => {
  let warnSpy;

  beforeEach(() => {
    jest.clearAllMocks();
    warnSpy = jest.spyOn(console, "warn").mockImplementation(() => {});
  });

  afterEach(() => {
    warnSpy.mockRestore();
  });

  it("normalizes prefixed handles before sending the login request", async () => {
    http.post.mockResolvedValue({
      accessToken: "token-123",
      refreshToken: "refresh-123",
      tokenType: "bearer",
      expiresIn: 3600,
      refreshExpiresIn: 2592000,
      user: {
        _id: "user-1",
        displayName: "Bilbao Vigilante",
        handle: "@BilbaoVigilante",
      },
    });

    const result = await loginRequest({
      identifier: " @BilbaoVigilante ",
      password: "stringst",
    });

    expect(http.post).toHaveBeenCalledWith("/auth/login", {
      identifier: "@BilbaoVigilante",
      password: "stringst",
      remember: true,
    }, {
      auth: false,
    });
    expect(result).toMatchObject({
      token: "token-123",
      accessToken: "token-123",
      tokenType: "bearer",
      expiresIn: 3600,
      user: {
        id: "user-1",
        handle: "BilbaoVigilante",
      },
    });
  });

  it("adds the @ prefix when the user enters a bare handle", async () => {
    http.post.mockResolvedValue({
      accessToken: "token-123",
      user: { _id: "user-1", handle: "@BilbaoVigilante" },
    });

    await loginRequest({ identifier: " BilbaoVigilante ", password: "stringst" });

    expect(http.post).toHaveBeenCalledWith(
      "/auth/login",
      expect.objectContaining({ identifier: "@BilbaoVigilante" }),
      { auth: false }
    );
  });

  it("trims but does not add a handle prefix to an email address", async () => {
    http.post.mockResolvedValue({
      accessToken: "token-123",
      user: { _id: "user-1", handle: "@BilbaoVigilante" },
    });

    await loginRequest({ identifier: " user@example.com ", password: "stringst" });

    expect(http.post).toHaveBeenCalledWith(
      "/auth/login",
      expect.objectContaining({ identifier: "user@example.com" }),
      { auth: false }
    );
  });

  it("rejects failed auth responses without returning a session", async () => {
    const error = new Error("Unauthorized");
    error.status = 401;
    http.post.mockRejectedValue(error);

    await expect(
      loginRequest({ identifier: "@BilbaoVigilante", password: "stringst" })
    ).rejects.toMatchObject({
      messageKey: "login.errors.invalidCredentials",
    });
  });

  it("rejects unexpected successful responses without a token and user", async () => {
    http.post.mockResolvedValue({
      accessToken: "token-123",
    });

    await expect(
      loginRequest({ identifier: "@BilbaoVigilante", password: "stringst" })
    ).rejects.toMatchObject({
      messageKey: "login.errors.auth",
    });
  });
});
