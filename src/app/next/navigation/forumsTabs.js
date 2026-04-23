export const FORUMS_TAB_IDS = {
  home: "home",
  myForums: "my-forums",
  suggested: "suggested",
};

const FORUMS_TAB_ALIASES = {
  inicio: FORUMS_TAB_IDS.home,
  home: FORUMS_TAB_IDS.home,
  "mis-foros": FORUMS_TAB_IDS.myForums,
  "my-forums": FORUMS_TAB_IDS.myForums,
  sugeridos: FORUMS_TAB_IDS.suggested,
  suggested: FORUMS_TAB_IDS.suggested,
  "para-ti": FORUMS_TAB_IDS.suggested,
};

export function normalizeForumsTab(tabId) {
  const normalized = String(tabId ?? "").trim().toLowerCase();
  return FORUMS_TAB_ALIASES[normalized] ?? FORUMS_TAB_IDS.home;
}

