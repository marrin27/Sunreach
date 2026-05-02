const getLinkHostname = (url) => {
  if (!url) return "";
  try {
    const parsed = new URL(url);
    return parsed.hostname.replace(/^www\./, "");
  } catch (error) {
    return "";
  }
};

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
