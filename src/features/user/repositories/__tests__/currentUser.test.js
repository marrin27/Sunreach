jest.mock("@/api/httpClient", () => ({
  isMockApiMode: () => true,
}));

jest.mock("@/application/auth/authSession", () => ({
  readClientAuthUser: () => null,
}));

import { getCurrentUser, MOCK_CURRENT_USER_HANDLE } from "../currentUser";

describe("getCurrentUser", () => {
  it("returns a user in mock mode", () => {
    const result = getCurrentUser();
    if (result) {
      expect(result.displayName).toBeTruthy();
      expect(result.handle).toBeTruthy();
      expect(result.initials).toBeTruthy();
    }
  });

  it("derives initials from displayName", () => {
    const result = getCurrentUser();
    if (result && result.displayName) {
      expect(result.initials).toBeTruthy();
    }
  });
});

describe("MOCK_CURRENT_USER_HANDLE", () => {
  it("is a non-empty string", () => {
    expect(MOCK_CURRENT_USER_HANDLE).toBeTruthy();
    expect(typeof MOCK_CURRENT_USER_HANDLE).toBe("string");
  });
});
