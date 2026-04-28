import fs from "fs";
import path from "path";

const root = path.resolve(__dirname, "../../..");

function read(relativePath) {
  return fs.readFileSync(path.join(root, relativePath), "utf8");
}

describe("Feed registry migration status", () => {
  const noRegistryViews = [
    ["History", "src/interfaces/History/logic/useHistoryController.js"],
    ["TrendDetail", "src/interfaces/Explore/TrendDetail/TrendDetail.logic.js"],
    ["Home", "src/interfaces/Home/logic/useHomeInteractions.js"],
    ["Lists/ListDetail", "src/interfaces/Lists/logic/useListsController.js"],
    ["Forums", "src/interfaces/Forums/logic/useForumsNewsActions.js"],
    ["Forums controller", "src/interfaces/Forums/logic/useForumsController.js"],
    ["Profile", "src/interfaces/Profile/parts/ProfileTimeline/ProfileTimeline.logic.js"],
    ["SearchResults", "src/interfaces/Explore/SearchResults/SearchResults.page.jsx"],
    ["AddNewsToList adapter", "src/interfaces/Lists/logic/AddNewsToListFeedAdapter.js"],
  ];

  test.each(noRegistryViews)("%s no registra registerInteractionHandlers", (_, relativePath) => {
    const source = read(relativePath);

    expect(source).not.toMatch(/registerInteractionHandlers\s*\(/);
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
