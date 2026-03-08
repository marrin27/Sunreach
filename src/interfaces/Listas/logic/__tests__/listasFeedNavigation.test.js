import fs from "fs";
import path from "path";

describe("Listas feed navigation ownership", () => {
  const logicPath = path.resolve(__dirname, "../useListasController.js");

  it("does not include direct feed fallback routing in local close handlers", () => {
    const source = fs.readFileSync(logicPath, "utf8");

    expect(source).not.toMatch(/fallbackPath\s*:/);
    expect(source).not.toMatch(/navigate\(buildPostPath\(/);
  });
});
