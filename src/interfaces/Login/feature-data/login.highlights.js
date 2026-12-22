/**
 * Marketing highlight descriptors rendered on the login page.
 *
 * Text remains as i18n keys so the page resolves visible copy through `t(...)`.
 *
 * @type {Array<{id: string, iconClass: string, titleKey: string, descriptionKey: string}>}
 */
export const LOGIN_HIGHLIGHTS = [
  {
    id: "immediacy",
    iconClass: "highlightIconPulse",
    titleKey: "login.highlights.immediacy.title",
    descriptionKey: "login.highlights.immediacy.description",
  },
  {
    id: "reliableAnalysis",
    iconClass: "highlightIconBars",
    titleKey: "login.highlights.reliableAnalysis.title",
    descriptionKey: "login.highlights.reliableAnalysis.description",
  },
  {
    id: "globalCoverage",
    iconClass: "highlightIconGlobe",
    titleKey: "login.highlights.globalCoverage.title",
    descriptionKey: "login.highlights.globalCoverage.description",
  },
];
