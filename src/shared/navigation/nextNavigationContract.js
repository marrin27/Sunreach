export const LEGACY_BRIDGE_QUERY_KEY = "legacyBridge";

function normalizeCandidatePath(value) {
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  if (!trimmed.startsWith("/")) return null;
  if (trimmed.startsWith("//")) return null;
  if (/^[a-zA-Z][a-zA-Z\d+\-.]*:/.test(trimmed)) return null;
  return trimmed;
}

export function resolveSafeReturnPath(candidatePath, fallbackPath = "/home") {
  return normalizeCandidatePath(candidatePath) ?? fallbackPath;
}

export function buildPathWithQuery(basePath, query = {}) {
  const safeBasePath = typeof basePath === "string" && basePath.trim() ? basePath : "/";
  const [pathWithoutQuery, existingQuery = ""] = safeBasePath.split("?");
  const searchParams = new URLSearchParams(existingQuery);

  Object.entries(query).forEach(([key, value]) => {
    if (!key) return;
    if (value == null || value === "") {
      searchParams.delete(key);
      return;
    }

    searchParams.set(key, String(value));
  });

  const serialized = searchParams.toString();
  return serialized ? `${pathWithoutQuery}?${serialized}` : pathWithoutQuery;
}

export function appendReturnToQuery(targetPath, returnTo) {
  const safeReturnTo = normalizeCandidatePath(returnTo);
  if (!safeReturnTo) {
    return targetPath;
  }

  return buildPathWithQuery(targetPath, { returnTo: safeReturnTo });
}

export function readNavigationContext({ search = "", state = null } = {}) {
  const params = new URLSearchParams(String(search ?? "").replace(/^\?/, ""));
  const queryReturnTo = normalizeCandidatePath(params.get("returnTo"));
  const queryNonMediaReturnTo = normalizeCandidatePath(params.get("nonMediaReturnTo"));

  const stateReturnTo =
    typeof state?.returnTo === "string" ? normalizeCandidatePath(state.returnTo) : null;
  const stateNonMediaReturnTo =
    typeof state?.nonMediaReturnTo === "string"
      ? normalizeCandidatePath(state.nonMediaReturnTo)
      : null;

  return {
    returnTo: queryReturnTo ?? stateReturnTo ?? null,
    nonMediaReturnTo: queryNonMediaReturnTo ?? stateNonMediaReturnTo ?? null,
  };
}

export function shouldBypassLegacyBridge(search = "") {
  const params = new URLSearchParams(String(search ?? "").replace(/^\?/, ""));
  return params.get(LEGACY_BRIDGE_QUERY_KEY) === "1";
}

export function buildLegacyBridgePath(path) {
  return buildPathWithQuery(path, { [LEGACY_BRIDGE_QUERY_KEY]: "1" });
}
