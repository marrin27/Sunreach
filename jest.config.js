import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const moduleNameMapper = {
  "^@/(.*)$": "<rootDir>/src/$1",
  "^@collections/(.*)$": "<rootDir>/collections/$1",
  "\\.(css|less|sass|scss)$": "<rootDir>/src/test-utils/styleMock.js",
  "^../news/NewsCard$": path.resolve(__dirname, "src/components/posts/news/NewsCard.jsx"),
  "^import.meta.env$": "<rootDir>/src/test-utils/__mocks__/importMetaEnv.js",
};

export default {
  testEnvironment: "jest-environment-jsdom",
  setupFilesAfterEnv: ["<rootDir>/src/setupTests.js"],
  moduleNameMapper,
  transform: {
    "^.+\\.[jt]sx?$": "babel-jest",
  },
  modulePathIgnorePatterns: ["<rootDir>/.kilo/"],
  testPathIgnorePatterns: ["<rootDir>/node_modules/", "/.kilo/worktrees/"],
  collectCoverage: true,
  coverageDirectory: "coverage",
  coverageReporters: ["text", "lcov"],
  coveragePathIgnorePatterns: [
    "/node_modules/",
    "/.kilo/worktrees/",
    "/__tests__/",
    "/test-utils/",
    "/setupTests.js",
  ],
  injectGlobals: true,
  extensionsToTreatAsEsm: [".jsx", ".tsx", ".ts"],
};
