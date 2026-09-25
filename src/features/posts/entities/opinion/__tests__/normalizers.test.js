import { resolveOpinionPositions, resolveOpinionConclusions, resolveAmaQuestions } from "../normalizers";

describe("resolveOpinionPositions", () => {
  it("returns default positions for basic opinion", () => {
    const result = resolveOpinionPositions({});
    expect(result).toHaveLength(3);
    expect(result[0].id).toBe("a-favor");
  });

  it("uses custom positions when provided", () => {
    const opinion = {
      positions: [{ id: "yes", label: "Yes" }, { id: "no", label: "No" }],
    };
    const result = resolveOpinionPositions(opinion);
    expect(result).toHaveLength(2);
    expect(result[0].id).toBe("yes");
  });

  it("returns empty for poll opinions", () => {
    const result = resolveOpinionPositions({}, { hasPoll: true });
    expect(result).toEqual([]);
  });

  it("returns empty for AMA opinions", () => {
    const result = resolveOpinionPositions({}, { isAma: true });
    expect(result).toEqual([]);
  });

  it("distributes support counts evenly", () => {
    const opinion = { participantCount: 10 };
    const result = resolveOpinionPositions(opinion);
    const totalSupport = result.reduce((sum, p) => sum + p.supportCount, 0);
    expect(totalSupport).toBe(10);
  });

  it("uses provided supportCount when finite", () => {
    const opinion = {
      positions: [{ id: "p1", label: "P1", supportCount: 5 }],
    };
    const result = resolveOpinionPositions(opinion);
    expect(result[0].supportCount).toBe(5);
  });
});

describe("resolveOpinionConclusions", () => {
  it("returns default conclusions when none provided", () => {
    const result = resolveOpinionConclusions({});
    expect(result).toHaveLength(2);
  });

  it("uses custom conclusions when provided", () => {
    const opinion = { conclusions: ["Conclusion 1", "Conclusion 2"] };
    const result = resolveOpinionConclusions(opinion);
    expect(result).toEqual(["Conclusion 1", "Conclusion 2"]);
  });

  it("returns empty for poll opinions", () => {
    const result = resolveOpinionConclusions({}, { hasPoll: true });
    expect(result).toEqual([]);
  });

  it("filters out falsy conclusions", () => {
    const opinion = { conclusions: ["Valid", null, "", "Also valid"] };
    const result = resolveOpinionConclusions(opinion);
    expect(result).toEqual(["Valid", "Also valid"]);
  });
});

describe("resolveAmaQuestions", () => {
  it("returns empty for non-AMA opinions", () => {
    const result = resolveAmaQuestions({ id: "op1" }, false);
    expect(result).toEqual([]);
  });

  it("returns empty when no questions", () => {
    const result = resolveAmaQuestions({ id: "op1" }, true);
    expect(result).toEqual([]);
  });

  it("resolves AMA questions with opinion-scoped ids", () => {
    const opinion = {
      id: "op1",
      amaQuestions: [{ id: "q1", text: "Question 1", answer: "Answer 1" }],
    };
    const result = resolveAmaQuestions(opinion, true);
    expect(result).toHaveLength(1);
    expect(result[0].id).toBe("op1-q1");
  });

  it("keeps existing scoped ids", () => {
    const opinion = {
      id: "op1",
      amaQuestions: [{ id: "op1-q1", text: "Question 1" }],
    };
    const result = resolveAmaQuestions(opinion, true);
    expect(result[0].id).toBe("op1-q1");
  });

  it("sets null answer when absent", () => {
    const opinion = {
      id: "op1",
      amaQuestions: [{ id: "q1", text: "Question 1" }],
    };
    const result = resolveAmaQuestions(opinion, true);
    expect(result[0].answer).toBeNull();
  });
});
