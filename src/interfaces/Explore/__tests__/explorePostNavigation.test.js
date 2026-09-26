import fs from "fs";
import path from "path";

describe("Explore post navigation ownership", () => {
  const searchResultsPath = path.resolve(__dirname, "../SearchResults/SearchResults.page.jsx");
  const trendDetailPath = path.resolve(__dirname, "../TrendDetail/hooks/useTrendDetailController.js");
  const explorePagePath = path.resolve(__dirname, "../Explore.page.jsx");
  const exploreStylesPath = path.resolve(__dirname, "../Explore.module.css");

  it("does not pass local fallbackPath for post detail close", () => {
    const source = `${fs.readFileSync(searchResultsPath, "utf8")}\n${fs.readFileSync(trendDetailPath, "utf8")}`;

    expect(source).not.toMatch(/closeFeedDetail\(\{\s*fallbackPath/);
  });

  it("TrendDetail usa contrato de post", () => {
    const source = fs.readFileSync(trendDetailPath, "utf8");

    expect(source).toContain("createTrendDetailPostBehaviorContract");
  });

  it("limita el volumen visible y ofrece carga progresiva", () => {
    const source = fs.readFileSync(explorePagePath, "utf8");

    expect(source).toContain("useState(EXPLORE_LIMITS.trendItemsMax)");
    expect(source).toContain("availableEntries.slice(0, visibleTrendCount)");
    expect(source).toContain("count + EXPLORE_LIMITS.trendItemsMax");
    expect(source).toContain("t(\"explore.showMore\"");
  });

  it("mantiene el contrato de contención de filas y estados vacíos", () => {
    const pageSource = fs.readFileSync(explorePagePath, "utf8");
    const styles = fs.readFileSync(exploreStylesPath, "utf8");

    expect(pageSource).toContain("<EmptyState");
    expect(pageSource).toContain("availableEntries.length === 0");
    expect(styles).toMatch(/\.trendItem\s*\{[^}]*min-width:\s*0/);
    expect(styles).toMatch(/\.trendText\s*\{[^}]*min-width:\s*0/);
    expect(styles).toMatch(/\.trendTopic\s*\{[^}]*overflow-wrap:\s*anywhere/);
    expect(styles).toMatch(/\.trendDescription\s*\{[^}]*overflow-wrap:\s*anywhere/);
    expect(styles).toMatch(/\.trendMedia\s*\{[^}]*width:\s*120px/);
  });
});
