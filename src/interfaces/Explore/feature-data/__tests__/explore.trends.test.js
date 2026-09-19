import { formatTrendActivityLabel } from "../explore.trends";

const translations = {
  "trends.activity_one": "{{value}} {{unit}}",
  "trends.activity_other": "{{value}} {{unit}}",
  "trends.units.mentions_other": "menciones",
};

function createTranslator() {
  return (key, params = {}, fallback = "") => {
    const template = translations[key] ?? fallback;
    return template.replace(/\{\{(\w+)\}\}/g, (_, name) => params[name] ?? "");
  };
}

describe("formatTrendActivityLabel", () => {
  const t = createTranslator();

  it("formats Spanish compact activity without storing presentation text", () => {
    expect(formatTrendActivityLabel({ count: 18300, locale: "es", t })).toBe("18K menciones");
  });

  it("formats English compact activity with a localized long unit", () => {
    expect(formatTrendActivityLabel({ count: 18300, locale: "en", t })).toBe("18K menciones");
  });

  it("returns an empty label for invalid counts", () => {
    expect(formatTrendActivityLabel({ count: null, locale: "es", t })).toBe("");
  });
});