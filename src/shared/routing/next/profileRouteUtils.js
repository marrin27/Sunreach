export const PROFILE_DEFAULT_TAB = "news";

const PROFILE_ALLOWED_TABS = new Set(["news", "opinions", "lists"]);

export function normalizeProfileHandleFromParam(handleParam) {
  const rawHandle = decodeURIComponent(handleParam ?? "");
  if (!rawHandle.startsWith("@")) {
    return null;
  }

  const cleanHandle = rawHandle.replace(/^@+/, "").trim();
  return cleanHandle ? `@${cleanHandle}` : null;
}

export function normalizeProfileTab(tabParam) {
  const normalizedTab = String(tabParam ?? "").trim().toLowerCase();

  if (!PROFILE_ALLOWED_TABS.has(normalizedTab)) {
    return null;
  }

  return normalizedTab;
}
