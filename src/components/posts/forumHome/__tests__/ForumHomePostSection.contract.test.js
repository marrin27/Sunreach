import fs from "fs";
import path from "path";

describe("ForumHomePostSection post contract", () => {
  it("does not redefine critical semantics outside the inherited contract", () => {
    const source = fs.readFileSync(path.resolve(__dirname, "../ForumHomePostSection.jsx"), "utf8");

    expect(source).toMatch(/postBehaviorContract=\{postBehaviorContract\}/);
    expect(source).not.toMatch(/onSelect=/);
    expect(source).not.toMatch(/onOpenContribution=/);
    expect(source).not.toMatch(/buildNewsPath|appendReturnToQuery/);
  });
});
