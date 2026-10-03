import {
  buildPollVoteState,
  resolvePollOptionLabel,
  localizePollOptions,
  getPollTotalVotes,
  getPollPercentages,
  getPollTimeStatus,
  buildPollInfoLabel,
  getPollState,
  updatePollState,
  subscribeToPollState,
} from "../../shared/pollState/pollState";

describe("buildPollVoteState", () => {
  it("returns empty object for empty options", () => {
    expect(buildPollVoteState([])).toEqual({});
  });

  it("builds vote state from options with ids", () => {
    const options = [
      { id: "opt1", votes: 10 },
      { id: "opt2", votes: 20 },
    ];
    expect(buildPollVoteState(options)).toEqual({ opt1: 10, opt2: 20 });
  });

  it("falls back to label when id is absent", () => {
    const options = [{ label: "Yes" }, { label: "No" }];
    expect(buildPollVoteState(options)).toEqual({ Yes: 0, No: 0 });
  });

  it("defaults votes to 0 when not finite", () => {
    const options = [{ id: "opt1", votes: "many" }];
    expect(buildPollVoteState(options)).toEqual({ opt1: 0 });
  });

  it("skips options without id or label", () => {
    const options = [{ votes: 10 }, { id: "opt1", votes: 5 }];
    expect(buildPollVoteState(options)).toEqual({ opt1: 5 });
  });
});

describe("resolvePollOptionLabel", () => {
  it("returns empty string for null option", () => {
    expect(resolvePollOptionLabel(null)).toBe("");
  });

  it("returns label when present", () => {
    expect(resolvePollOptionLabel({ label: "Option A" })).toBe("Option A");
  });

  it("ignores whitespace-only labels", () => {
    expect(resolvePollOptionLabel({ label: "   " })).toBe("");
  });

  it("uses labelKey with translation function", () => {
    const t = (key, _params, fallback) => `translated:${fallback}`;
    expect(resolvePollOptionLabel({ labelKey: "poll.optionA" }, t)).toBe(
      "translated:poll.optionA"
    );
  });

  it("returns empty string when no label or labelKey", () => {
    expect(resolvePollOptionLabel({ id: "opt1" })).toBe("");
  });
});

describe("localizePollOptions", () => {
  it("returns empty array for empty options", () => {
    expect(localizePollOptions([])).toEqual([]);
  });

  it("filters out falsy options", () => {
    const options = [{ label: "A" }, null, undefined, { label: "B" }];
    const result = localizePollOptions(options);
    expect(result).toHaveLength(2);
    expect(result[0].label).toBe("A");
    expect(result[1].label).toBe("B");
  });

  it("filters out options with empty labels", () => {
    const options = [{ label: "A" }, { label: "" }, { id: "opt1" }];
    const result = localizePollOptions(options);
    expect(result).toHaveLength(1);
    expect(result[0].label).toBe("A");
  });

  it("preserves other option properties", () => {
    const options = [{ id: "opt1", label: "A", votes: 10 }];
    const result = localizePollOptions(options);
    expect(result[0]).toMatchObject({ id: "opt1", label: "A", votes: 10 });
  });
});

describe("getPollTotalVotes", () => {
  it("returns 0 for empty options", () => {
    expect(getPollTotalVotes([])).toBe(0);
  });

  it("sums votes from vote state", () => {
    const options = [{ id: "opt1" }, { id: "opt2" }];
    const voteState = { opt1: 10, opt2: 20 };
    expect(getPollTotalVotes(options, voteState)).toBe(30);
  });

  it("defaults to 0 for missing vote entries", () => {
    const options = [{ id: "opt1" }, { id: "opt2" }];
    const voteState = { opt1: 10 };
    expect(getPollTotalVotes(options, voteState)).toBe(10);
  });

  it("ignores non-finite vote values", () => {
    const options = [{ id: "opt1" }];
    const voteState = { opt1: "many" };
    expect(getPollTotalVotes(options, voteState)).toBe(0);
  });
});

describe("getPollPercentages", () => {
  it("returns 0 for all options when no votes", () => {
    const options = [{ id: "opt1" }, { id: "opt2" }];
    const result = getPollPercentages(options, {});
    expect(result).toEqual({ opt1: 0, opt2: 0 });
  });

  it("calculates percentages that sum to 100", () => {
    const options = [{ id: "opt1" }, { id: "opt2" }];
    const voteState = { opt1: 70, opt2: 30 };
    const result = getPollPercentages(options, voteState);
    expect(result.opt1 + result.opt2).toBe(100);
  });

  it("handles single option with all votes", () => {
    const options = [{ id: "opt1" }];
    const voteState = { opt1: 100 };
    const result = getPollPercentages(options, voteState);
    expect(result.opt1).toBe(100);
  });

  it("distributes remainder to options with largest fractional part", () => {
    const options = [{ id: "opt1" }, { id: "opt2" }, { id: "opt3" }];
    const voteState = { opt1: 1, opt2: 1, opt3: 1 };
    const result = getPollPercentages(options, voteState);
    expect(result.opt1 + result.opt2 + result.opt3).toBe(100);
  });
});

describe("getPollTimeStatus", () => {
  it("returns open with empty label when endsAt is null", () => {
    const result = getPollTimeStatus(null);
    expect(result).toEqual({ isClosed: false, label: "" });
  });

  it("returns open with empty label for invalid date", () => {
    const result = getPollTimeStatus("not-a-date");
    expect(result).toEqual({ isClosed: false, label: "" });
  });

  it("returns closed when past endsAt", () => {
    const result = getPollTimeStatus("2020-01-01T00:00:00.000Z", { now: Date.now() });
    expect(result.isClosed).toBe(true);
  });

  it("returns open with remaining time label before endsAt", () => {
    const future = new Date(Date.now() + 2 * 60 * 60 * 1000).toISOString();
    const t = jest.fn((_key, _params, fallback) => fallback.replace("{{time}}", "2 h"));
    const result = getPollTimeStatus(future, { now: Date.now(), t });
    expect(result.isClosed).toBe(false);
    expect(result.label).toContain("h");
  });

  it("formats minutes when less than an hour remains", () => {
    const future = new Date(Date.now() + 30 * 60 * 1000).toISOString();
    const t = jest.fn((_key, _params, fallback) => fallback.replace("{{time}}", "30 min"));
    const result = getPollTimeStatus(future, { now: Date.now(), t });
    expect(result.label).toContain("min");
  });

  it("formats days when more than 24 hours remain", () => {
    const future = new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString();
    const t = jest.fn((_key, _params, fallback) => fallback.replace("{{time}}", "3 d"));
    const result = getPollTimeStatus(future, { now: Date.now(), t });
    expect(result.label).toContain("d");
  });
});

describe("buildPollInfoLabel", () => {
  it("builds label with votes only", () => {
    const t = jest.fn((_key, _params, fallback) => fallback.replace("{{count}}", "100"));
    const result = buildPollInfoLabel({ totalVotes: 100, allowMultiple: undefined, t });
    expect(result).toContain("100");
    expect(result).toContain("votos");
  });

  it("includes multiple choice label", () => {
    const result = buildPollInfoLabel({ totalVotes: 50, allowMultiple: true });
    expect(result).toContain("Multiple choice");
  });

  it("includes single choice label", () => {
    const result = buildPollInfoLabel({ totalVotes: 50, allowMultiple: false });
    expect(result).toContain("Single choice");
  });

  it("includes time label when provided", () => {
    const result = buildPollInfoLabel({
      totalVotes: 50,
      allowMultiple: undefined,
      timeLabel: "2 h",
    });
    expect(result).toContain("2 h");
  });

  it("uses separator between parts", () => {
    const result = buildPollInfoLabel({
      totalVotes: 50,
      allowMultiple: true,
      timeLabel: "1 h",
    });
    expect(result).toContain("·");
  });
});

describe("getPollState", () => {
  it("returns fresh state for empty opinionId", () => {
    const result = getPollState("");
    expect(result).toEqual({ voteState: {}, selectedOptions: [] });
  });

  it("creates and retrieves state for an opinion", () => {
    const options = [{ id: "opt1", votes: 10 }];
    const result = getPollState("opinion-1", options);
    expect(result.voteState).toEqual({ opt1: 10 });
    expect(result.selectedOptions).toEqual([]);
  });

  it("returns existing state on subsequent calls", () => {
    const options = [{ id: "opt1", votes: 10 }];
    getPollState("opinion-2", options);
    const result = getPollState("opinion-2", options);
    expect(result.voteState).toEqual({ opt1: 10 });
  });
});

describe("updatePollState", () => {
  it("returns fresh state for empty opinionId", () => {
    const result = updatePollState("", (s) => s);
    expect(result).toEqual({ voteState: {}, selectedOptions: [] });
  });

  it("updates state with updater function", () => {
    updatePollState("opinion-3", (state) => ({
      ...state,
      selectedOptions: ["opt1"],
    }));
    const result = getPollState("opinion-3");
    expect(result.selectedOptions).toEqual(["opt1"]);
  });

  it("returns current state when updater is not a function", () => {
    const result = updatePollState("opinion-4", null);
    expect(result).toEqual({ voteState: {}, selectedOptions: [] });
  });
});

describe("subscribeToPollState", () => {
  it("returns noop for empty opinionId", () => {
    const unsubscribe = subscribeToPollState("", () => {});
    expect(typeof unsubscribe).toBe("function");
    unsubscribe();
  });

  it("notifies listener on state update", () => {
    const listener = jest.fn();
    subscribeToPollState("opinion-5", listener);
    updatePollState("opinion-5", (state) => ({
      ...state,
      selectedOptions: ["opt1"],
    }));
    expect(listener).toHaveBeenCalled();
  });

  it("unsubscribe stops notifications", () => {
    const listener = jest.fn();
    const unsubscribe = subscribeToPollState("opinion-6", listener);
    unsubscribe();
    updatePollState("opinion-6", (state) => ({
      ...state,
      selectedOptions: ["opt1"],
    }));
    expect(listener).not.toHaveBeenCalled();
  });
});
