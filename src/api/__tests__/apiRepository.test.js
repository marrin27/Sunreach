jest.mock("@/api/httpClient", () => {
  const mockGet = jest.fn();
  const mockPost = jest.fn();
  const mockIsMockApiMode = jest.fn();
  return {
    __esModule: true,
    default: {
      get: mockGet,
      post: mockPost,
    },
    isMockApiMode: mockIsMockApiMode,
    mockGet,
    mockPost,
    mockIsMockApiMode,
  };
});

import http, { isMockApiMode } from "@/api/httpClient";
import {
  isArrayPayload,
  isObjectPayload,
  resolveApiOrMock,
  mutateApiOrMock,
} from "../apiRepository";

const { mockGet, mockPost, mockIsMockApiMode } = jest.requireMock("@/api/httpClient");

describe("isArrayPayload", () => {
  it("returns true for arrays", () => {
    expect(isArrayPayload([])).toBe(true);
    expect(isArrayPayload([1, 2, 3])).toBe(true);
  });

  it("returns false for non-arrays", () => {
    expect(isArrayPayload(null)).toBe(false);
    expect(isArrayPayload(undefined)).toBe(false);
    expect(isArrayPayload({})).toBe(false);
    expect(isArrayPayload("string")).toBe(false);
    expect(isArrayPayload(123)).toBe(false);
  });
});

describe("isObjectPayload", () => {
  it("returns true for non-null objects", () => {
    expect(isObjectPayload({})).toBe(true);
    expect(isObjectPayload({ key: "value" })).toBe(true);
  });

  it("returns false for arrays", () => {
    expect(isObjectPayload([])).toBe(false);
    expect(isObjectPayload([1, 2])).toBe(false);
  });

  it("returns false for null and primitives", () => {
    expect(isObjectPayload(null)).toBe(false);
    expect(isObjectPayload(undefined)).toBe(false);
    expect(isObjectPayload("string")).toBe(false);
    expect(isObjectPayload(123)).toBe(false);
  });
});

describe("resolveApiOrMock", () => {
  it("throws if mockResolver is not a function", async () => {
    await expect(resolveApiOrMock({ mockResolver: null })).rejects.toThrow(
      "mockResolver is required"
    );
  });

  it("returns mock data in mock mode", async () => {
    mockIsMockApiMode.mockReturnValue(true);
    const mockData = { id: "1", name: "Test" };
    const result = await resolveApiOrMock({
      path: "/test",
      mockResolver: () => mockData,
    });
    expect(result).toEqual(mockData);
  });

  it("calls http.get in real mode", async () => {
    mockIsMockApiMode.mockReturnValue(false);
    mockGet.mockResolvedValue({ id: "1" });
    const result = await resolveApiOrMock({
      path: "/test",
      mockResolver: () => ({}),
    });
    expect(mockGet).toHaveBeenCalledWith("/test");
    expect(result).toEqual({ id: "1" });
  });

  it("validates response when validator provided", async () => {
    mockIsMockApiMode.mockReturnValue(false);
    mockGet.mockResolvedValue({ invalid: true });
    await expect(
      resolveApiOrMock({
        path: "/test",
        mockResolver: () => ({}),
        validate: (data) => !data.invalid,
      })
    ).rejects.toThrow("Invalid API response");
  });
});

describe("mutateApiOrMock", () => {
  it("throws if mockResolver is not a function", async () => {
    await expect(mutateApiOrMock({ mockResolver: null })).rejects.toThrow(
      "mockResolver is required"
    );
  });

  it("returns mock data in mock mode", async () => {
    mockIsMockApiMode.mockReturnValue(true);
    const mockData = { success: true };
    const result = await mutateApiOrMock({
      path: "/test",
      mockResolver: () => mockData,
    });
    expect(result).toEqual(mockData);
  });

  it("calls http.post in real mode", async () => {
    mockIsMockApiMode.mockReturnValue(false);
    mockPost.mockResolvedValue({ success: true });
    const payload = { data: "test" };
    await mutateApiOrMock({
      path: "/test",
      payload,
      mockResolver: () => ({}),
    });
    expect(mockPost).toHaveBeenCalledWith("/test", payload);
  });
});
