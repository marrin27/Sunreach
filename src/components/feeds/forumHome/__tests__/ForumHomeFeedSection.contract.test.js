import fs from "fs";
import path from "path";

describe("ForumHomeFeedSection feed contract", () => {
  it("no redefine semÃ¡ntica crÃ­tica fuera del contrato heredado", () => {
    const source = fs.readFileSync(path.resolve(__dirname, "./ForumHomeFeedSection.jsx"), "utf8");

    expect(source).toMatch(/feedBehaviorContract=\{feedBehaviorContract\}/);
    expect(source).not.toMatch(/onSelect=/);
    expect(source).not.toMatch(/onOpenContribution=/);
    expect(source).not.toMatch(/buildNewsPath|appendReturnToQuery/);
  });
});
