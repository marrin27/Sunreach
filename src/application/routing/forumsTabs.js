export const FORUMS_TAB_IDS = {
  home: "home",
  myForums: "my-forums",
  suggested: "suggested",
};

export const FORUM_DETAIL_TAB_IDS = {
  opinions: "opinions",
  news: "news",
  communications: "communications",
  members: "members",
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

const FORUM_DETAIL_TAB_ALIASES = {
  opinions: FORUM_DETAIL_TAB_IDS.opinions,
  opiniones: FORUM_DETAIL_TAB_IDS.opinions,
  news: FORUM_DETAIL_TAB_IDS.news,
  noticias: FORUM_DETAIL_TAB_IDS.news,
  communications: FORUM_DETAIL_TAB_IDS.communications,
  comunicaciones: FORUM_DETAIL_TAB_IDS.communications,
  members: FORUM_DETAIL_TAB_IDS.members,
  miembros: FORUM_DETAIL_TAB_IDS.members,
};

export function normalizeForumDetailTab(tabId) {
  const normalized = String(tabId ?? "").trim().toLowerCase();
  return FORUM_DETAIL_TAB_ALIASES[normalized] ?? FORUM_DETAIL_TAB_IDS.opinions;
}
