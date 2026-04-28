import fs from "fs";
import path from "path";

const root = path.resolve(__dirname, "../../..");

function read(relativePath) {
  return fs.readFileSync(path.join(root, relativePath), "utf8");
}

function listSourceFiles(relativeDir) {
  const absoluteDir = path.join(root, relativeDir);
  const entries = fs.readdirSync(absoluteDir, { withFileTypes: true });

  return entries.flatMap((entry) => {
    const absolutePath = path.join(absoluteDir, entry.name);
    const relativePath = path.relative(root, absolutePath).replace(/\\/g, "/");

    if (entry.isDirectory()) {
      if (entry.name === "__tests__") return [];
      return listSourceFiles(relativePath);
    }

    if (!/\.(js|jsx)$/.test(entry.name)) return [];
    return [relativePath];
  });
}

describe("Feed registry migration status", () => {
  const feedViewDirs = [
    ["Home", "src/interfaces/Home"],
    ["History", "src/interfaces/History"],
    ["TrendDetail", "src/interfaces/Explore/TrendDetail"],
    ["Forums", "src/interfaces/Forums"],
    ["Lists/AddNewsToList", "src/interfaces/Lists"],
    ["Profile", "src/interfaces/Profile"],
    ["SearchResults", "src/interfaces/Explore/SearchResults"],
  ];

  test.each(feedViewDirs)("%s no importa ni llama registerInteractionHandlers", (_, relativeDir) => {
    const offenders = listSourceFiles(relativeDir).filter((relativePath) =>
      /\bregisterInteractionHandlers\b/.test(read(relativePath))
    );

    expect(offenders).toEqual([]);
  });

  it("Forums no mantiene bridges legacy de detalle", () => {
    const source = read("src/interfaces/Forums/logic/useForumsNewsActions.js");

    expect(source).not.toMatch(/openNewsDetail:\s*\(/);
    expect(source).not.toMatch(/openOpinionDetail:\s*\(/);
    expect(source).not.toMatch(/openFeedMedia:\s*\(/);
    expect(source).not.toMatch(/openProfile:\s*\(/);
  });

  it("AddNewsToList mantiene preview embedded explicito sin registry", () => {
    const adapterSource = read("src/interfaces/Lists/logic/AddNewsToListFeedAdapter.js");
    const controllerSource = read("src/interfaces/Lists/logic/useListsController.js");

    expect(adapterSource).toContain("onPreviewNews");
    expect(controllerSource).toContain("createAddNewsToListFeedBehaviorContract");
    expect(controllerSource).toContain("onPreviewNews");
    expect(controllerSource).not.toMatch(/registerInteractionHandlers\s*\(/);
  });
});
