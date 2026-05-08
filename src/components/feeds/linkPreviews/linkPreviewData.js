/**
 * Extracts a clean hostname from a URL.
 *
 * @param {string} url - URL candidate.
 * @returns {string} Hostname without `www.`, or empty string.
 */
const getLinkHostname = (url) => {
  if (!url) return "";
  try {
    const parsed = new URL(url);
    return parsed.hostname.replace(/^www\./, "");
  } catch (error) {
    return "";
  }
};

/**
 * Normalizes a link descriptor into preview card data.
 *
 * @param {string|Object} link - URL string or link descriptor.
 * @returns {Object|null} Link preview data or null without URL.
 */
export const getLinkPreviewData = (link) => {
  if (!link) return null;
  const url = typeof link === "string" ? link : link?.url;
  if (!url) return null;

  const host = getLinkHostname(url);
  const title =
    (typeof link === "object" && (link.title || link.label || link.headline)) ||
    host ||
    url;
  const description =
    typeof link === "object" ? link.description || link.summary || "" : "";
  const image =
    typeof link === "object"
      ? link.image || link.thumbnail || link.preview || ""
      : "";
  const imageAlt =
    typeof link === "object" ? link.imageAlt || link.alt || "" : "";
  const siteName =
    (typeof link === "object" && (link.siteName || link.source)) || host || url;

  return {
    url,
    title,
    description,
    image,
    imageAlt,
    siteName,
  };
};
