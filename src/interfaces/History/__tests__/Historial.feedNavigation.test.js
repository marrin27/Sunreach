import fs from "fs";
import path from "path";

describe("Historial feed navigation ownership", () => {
  const logicPath = path.resolve(__dirname, "../logic/useHistoryController.js");

  it("does not navigate directly to feed detail routes from local logic", () => {
    const source = fs.readFileSync(logicPath, "utf8");

    expect(source).not.toMatch(/navigate\(buildNewsPath\(/);
    expect(source).not.toMatch(/navigate\(buildOpinionPath\(/);
    expect(source).not.toMatch(/navigate\(buildNewsPath\(/);
    expect(source).not.toMatch(/FeedRouteService\.buildDetailPath/);
    expect(source).not.toMatch(/FeedRouteService\.buildMediaPath/);
  });

  it("does not register legacy interaction handlers", () => {
    const source = fs.readFileSync(logicPath, "utf8");

    expect(source).not.toMatch(/registerInteractionHandlers/);
  });
});
