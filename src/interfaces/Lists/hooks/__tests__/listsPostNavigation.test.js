import fs from "fs";
import path from "path";

describe("Lists post navigation ownership", () => {
  const logicPath = path.resolve(__dirname, "../useListsController.js");

  it("does not include direct post fallback routing in local close handlers", () => {
    const source = fs.readFileSync(logicPath, "utf8");

    expect(source).not.toMatch(/fallbackPath\s*:/);
    expect(source).not.toMatch(/navigate\(buildNewsPath\(/);
  });
});
