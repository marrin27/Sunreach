import fs from "fs";
import path from "path";

describe("Forums feed navigation ownership", () => {
  const controllerPath = path.resolve(__dirname, "../useForumsController.js");
  const newsActionsPath = path.resolve(__dirname, "../useForumsNewsActions.js");

  it("does not navigate directly to feed detail routes from Forums logic", () => {
    const controllerSource = fs.readFileSync(controllerPath, "utf8");
    const newsActionsSource = fs.readFileSync(newsActionsPath, "utf8");
    const source = `${controllerSource}\n${newsActionsSource}`;

    expect(source).not.toMatch(/navigate\(buildNewsPath\(/);
    expect(source).not.toMatch(/navigate\(buildOpinionPath\(/);
    expect(source).not.toMatch(/navigate\(buildNewsPath\(/);
  });
});
