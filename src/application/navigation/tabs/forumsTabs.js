/**
 * Canonical Forums overview tab ids.
 * @type {Object<string, string>}
 */
export const FORUMS_TAB_IDS = {
  home: "home",
  myForums: "my-forums",
  suggested: "suggested",
};

/**
 * Canonical Forum detail tab ids.
 * @type {Object<string, string>}
 */
export const FORUM_DETAIL_TAB_IDS = {
  opinions: "opinions",
  news: "news",
  communications: "communications",
  members: "members",
};

/**
 * Backward-compatible aliases for Forums overview route tabs.
 * @type {Object<string, string>}
 */
const FORUMS_TAB_ALIASES = {
  inicio: FORUMS_TAB_IDS.home,
  home: FORUMS_TAB_IDS.home,
  "mis-foros": FORUMS_TAB_IDS.myForums,
  "my-forums": FORUMS_TAB_IDS.myForums,
  sugeridos: FORUMS_TAB_IDS.suggested,
  suggested: FORUMS_TAB_IDS.suggested,
  "para-ti": FORUMS_TAB_IDS.suggested,
};

/**
 * Normalizes Forums overview tab route params.
 *
 * @param {string} tabId - Route tab id or legacy alias.
 * @returns {string} Canonical Forums overview tab id.
 */
export function normalizeForumsTab(tabId) {
  const normalized = String(tabId ?? "").trim().toLowerCase();
  return FORUMS_TAB_ALIASES[normalized] ?? FORUMS_TAB_IDS.home;
}

/**
 * Backward-compatible aliases for Forum detail route tabs.
 * @type {Object<string, string>}
 */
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

/**
 * Normalizes Forum detail tab route params.
 *
 * @param {string} tabId - Route tab id or legacy alias.
 * @returns {string} Canonical Forum detail tab id.
 */
export function normalizeForumDetailTab(tabId) {
  const normalized = String(tabId ?? "").trim().toLowerCase();
  return FORUM_DETAIL_TAB_ALIASES[normalized] ?? FORUM_DETAIL_TAB_IDS.opinions;
}
