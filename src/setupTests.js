// jest-dom adds custom jest matchers for asserting on DOM nodes.
// allows you to do things like:
// expect(element).toHaveTextContent(/react/i)
// learn more: https://github.com/testing-library/jest-dom
import "@testing-library/jest-dom";
import { TextDecoder, TextEncoder } from "util";

if (!global.TextEncoder) {
  global.TextEncoder = TextEncoder;
}

if (!global.TextDecoder) {
  global.TextDecoder = TextDecoder;
}

const mockEnv = { BASE_URL: "/" };

Object.defineProperty(globalThis, "importMetaEnv", {
  value: mockEnv,
  writable: true,
  configurable: true,
});

Object.defineProperty(globalThis, "importMeta", {
  value: { env: mockEnv },
  writable: true,
  configurable: true,
});

if (typeof localStorage !== "undefined") {
  beforeEach(() => {
    localStorage.removeItem("locale");
  });
}

jest.mock("@/components/menus/NavigationSidebar", () => ({
  __esModule: true,
  default: () => null,
}));
