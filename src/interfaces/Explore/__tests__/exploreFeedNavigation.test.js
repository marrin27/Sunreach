import fs from "fs";
import path from "path";

describe("Explore feed navigation ownership", () => {
  const searchResultsPath = path.resolve(__dirname, "../SearchResults/SearchResults.page.jsx");
  const trendDetailPath = path.resolve(__dirname, "../TrendDetail/TrendDetail.logic.js");

  it("does not pass local fallbackPath for feed detail close", () => {
    const source = `${fs.readFileSync(searchResultsPath, "utf8")}\n${fs.readFileSync(trendDetailPath, "utf8")}`;

    expect(source).not.toMatch(/closeFeedDetail\(\{\s*fallbackPath/);
  });

  it("TrendDetail does not register legacy interaction handlers", () => {
    const source = fs.readFileSync(trendDetailPath, "utf8");

    expect(source).not.toMatch(/registerInteractionHandlers/);
  });
});
