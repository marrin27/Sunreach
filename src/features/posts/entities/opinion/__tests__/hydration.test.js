import { hydrateOpinion } from "../hydration";

describe("hydrateOpinion", () => {
  it("hydrates opinion with default values", () => {
    const opinion = {
      id: "op1",
      format: "default",
      participantCount: 60,
    };
    const result = hydrateOpinion(opinion);
    expect(result.id).toBe("op1");
    expect(result.routeId).toBe("op1");
  });

  it("derives routeId from id when absent", () => {
    const result = hydrateOpinion({ id: "test-opinion" });
    expect(result.routeId).toBe("test-opinion");
  });

  it("hydrates createdBy user", () => {
    const opinion = {
      id: "op1",
      createdBy: "@BilbaoVigilante",
    };
    const result = hydrateOpinion(opinion);
    expect(result.createdBy).toBeTruthy();
  });

  it("resolves positions for non-poll, non-AMA opinions", () => {
    const opinion = {
      id: "op1",
      format: "standard",
      participantCount: 30,
    };
    const result = hydrateOpinion(opinion);
    expect(result.positions.length).toBeGreaterThan(0);
  });

  it("returns empty positions for AMA format", () => {
    const opinion = {
      id: "op1",
      format: "ama",
    };
    const result = hydrateOpinion(opinion);
    expect(result.positions).toEqual([]);
  });

  it("returns empty positions for poll format", () => {
    const opinion = {
      id: "op1",
      poll: { options: ["Option 1", "Option 2"] },
    };
    const result = hydrateOpinion(opinion);
    expect(result.positions).toEqual([]);
  });

  it("resolves AMA questions for AMA format", () => {
    const opinion = {
      id: "op1",
      format: "ama",
      amaQuestions: [{ id: "q1", text: "Question 1" }],
    };
    const result = hydrateOpinion(opinion);
    expect(result.amaQuestions).toHaveLength(1);
    expect(result.amaQuestions[0].id).toBe("op1-q1");
  });

  it("returns empty AMA questions for non-AMA format", () => {
    const opinion = {
      id: "op1",
      format: "standard",
      amaQuestions: [{ id: "q1", text: "Question 1" }],
    };
    const result = hydrateOpinion(opinion);
    expect(result.amaQuestions).toEqual([]);
  });

  it("resolves conclusions", () => {
    const opinion = {
      id: "op1",
      format: "standard",
      conclusions: ["Conclusion 1"],
    };
    const result = hydrateOpinion(opinion);
    expect(result.conclusions).toEqual(["Conclusion 1"]);
  });

  it("generates stats based on participantCount", () => {
    const opinion = {
      id: "op1",
      format: "standard",
      participantCount: 60,
    };
    const result = hydrateOpinion(opinion);
    expect(result.stats.replies).toBeGreaterThan(0);
    expect(result.stats.views).toBeGreaterThan(0);
  });

  it("ensures minimum stats values", () => {
    const opinion = {
      id: "op1",
      format: "standard",
      participantCount: 0,
    };
    const result = hydrateOpinion(opinion);
    expect(result.stats.replies).toBeGreaterThanOrEqual(4);
    expect(result.stats.likes).toBeGreaterThanOrEqual(6);
  });

  it("normalizes comments array", () => {
    const opinion = {
      id: "op1",
      comments: [{ id: "c1" }],
    };
    const result = hydrateOpinion(opinion);
    expect(Array.isArray(result.comments)).toBe(true);
  });

  it("returns empty comments when not array", () => {
    const opinion = {
      id: "op1",
      comments: "invalid",
    };
    const result = hydrateOpinion(opinion);
    expect(result.comments).toEqual([]);
  });
});
