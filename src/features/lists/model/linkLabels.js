/**
 * Extracts a readable hostname from a URL.
 *
 * @param {string} url URL string.
 * @returns {string} Hostname without leading `www.`, or an empty string.
 */
const getLinkHostname = (url) => {
  if (!url) return "";
  try {
    const parsed = new URL(url);
    return parsed.hostname.replace(/^www\./, "");
  } catch {
    return "";
  }
};

/**
 * Resolves the best displaand thebel for a link attachment.
 *
 * @param {string|object|null} link Link URL or link-like object.
 * @returns {string} Displaand thebel for the link.
 */
export const getLinkLabel = (link) => {
  if (!link) return "";
  if (typeof link === "string") return link;
  if (link.label) return link.label;
  if (link.title) return link.title;
  if (link.url) {
    const host = getLinkHostname(link.url);
    return host || link.url;
  }
  return "";
};
