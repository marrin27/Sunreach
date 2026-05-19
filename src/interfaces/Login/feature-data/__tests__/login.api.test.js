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

  it("posts the backend login payload without normalizing the identifier", async () => {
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
      identifier: " @BilbaoVigilante ",
      password: "stringst",
    }, {
      auth: false,
    });
    expect(result).toMatchObject({
      token: "token-123",
      refreshToken: "refresh-123",
      tokenType: "bearer",
      expiresIn: 3600,
      refreshExpiresIn: 2592000,
      user: {
        id: "user-1",
        handle: "@BilbaoVigilante",
      },
    });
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
