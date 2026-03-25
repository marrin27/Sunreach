import fs from "fs";
import path from "path";

describe("Foros feed navigation ownership", () => {
  const controllerPath = path.resolve(__dirname, "../useForumsController.js");
  const postActionsPath = path.resolve(__dirname, "../useForumsPostActions.js");

  it("does not navigate directly to feed detail routes from Foros logic", () => {
    const controllerSource = fs.readFileSync(controllerPath, "utf8");
    const postActionsSource = fs.readFileSync(postActionsPath, "utf8");
    const source = `${controllerSource}\n${postActionsSource}`;

    expect(source).not.toMatch(/navigate\(buildPostPath\(/);
    expect(source).not.toMatch(/navigate\(buildOpinionPath\(/);
    expect(source).not.toMatch(/navigate\(buildNewsPath\(/);
  });
});
