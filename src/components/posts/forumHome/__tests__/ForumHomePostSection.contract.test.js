import fs from "fs";
import path from "path";

describe("ForumHomeFeedSection post contract", () => {
  it("does not redefine critical semantics outside the inherited contract", () => {
    const source = fs.readFileSync(path.resolve(__dirname, "../ForumHomePostSection.jsx"), "utf8");

    expect(source).toMatch(/feedBehaviorContract=\{feedBehaviorContract\}/);
    expect(source).not.toMatch(/onSelect=/);
    expect(source).not.toMatch(/onOpenContribution=/);
    expect(source).not.toMatch(/buildNewsPath|appendReturnToQuery/);
  });
});
