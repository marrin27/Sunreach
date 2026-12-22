import { getEnv } from "@/config/env";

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