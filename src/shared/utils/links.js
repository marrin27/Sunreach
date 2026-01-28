export const getLinkHostname = (url) => {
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

export const getLinkPreviewData = (link) => {
  if (!link) return null;
  const url = typeof link === "string" ? link : link?.url;
  if (!url) return null;

  const host = getLinkHostname(url);
  const title =
    (typeof link === "object" && (link.title || link.headline)) || "";
  const image =
    typeof link === "object"
      ? link.image || link.thumbnail || link.preview || ""
      : "";
  const imageAlt =
    typeof link === "object" ? link.imageAlt || link.alt || "" : "";
  const siteName =
    (typeof link === "object" && (link.siteName || link.source)) || host;

  return {
    url,
    title,
    image,
    imageAlt,
    siteName,
  };
};

const buildProxyUrl = (url) => {
  if (!url) return "";
  if (url.startsWith("https://")) {
    return `https://r.jina.ai/https://${url.slice("https://".length)}`;
  }
  if (url.startsWith("http://")) {
    return `https://r.jina.ai/http://${url.slice("http://".length)}`;
  }
  return `https://r.jina.ai/https://${url}`;
};

const extractMetaContent = (html, property) => {
  if (!html || !property) return "";
  const pattern = new RegExp(
    `<meta[^>]+(?:property|name)=['"]${property}['"][^>]+content=['"]([^'"]+)['"]`,
    "i"
  );
  const match = html.match(pattern);
  return match?.[1]?.trim() ?? "";
};

const extractTitle = (html) => {
  if (!html) return "";
  const match = html.match(/<title>(.*?)<\/title>/i);
  return match?.[1]?.replace(/\s+/g, " ").trim() ?? "";
};

export const fetchLinkPreviewData = async (url) => {
  if (!url) return null;
  try {
    const proxyUrl = buildProxyUrl(url);
    const response = await fetch(proxyUrl);
    if (!response.ok) return null;
    const html = await response.text();
    const title = extractMetaContent(html, "og:title") || extractTitle(html);
    const image = extractMetaContent(html, "og:image");
    const siteName =
      extractMetaContent(html, "og:site_name") || getLinkHostname(url);

    if (!title && !image) return null;

    return {
      url,
      title,
      image,
      imageAlt: "",
      siteName,
    };
  } catch (error) {
    return null;
  }
};
