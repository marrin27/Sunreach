import { i18nResources } from "../resources";

describe("post localization compatibility", () => {
  it.each(["en", "es", "fr"])("aliases individual-content copy for %s", (locale) => {
    expect(i18nResources[locale].post).toBe(i18nResources[locale].post);
    expect(i18nResources[locale].timeline).toBe(i18nResources[locale].post);
  });
});