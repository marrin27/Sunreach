const DEFAULT_SPACE_TOKEN = "+";

function normalizeRawRouteText(value, { spaceToken = DEFAULT_SPACE_TOKEN } = {}) {
  const raw = String(value ?? "").trim();
  if (!raw) return "";

  const normalizedSpaceValue = spaceToken ? raw.replaceAll(spaceToken, " ") : raw;

  try {
    return decodeURIComponent(normalizedSpaceValue);
  } catch {
    return normalizedSpaceValue;
  }
}

function normalizeWhitespace(value, options = {}) {
  return normalizeRawRouteText(value, options).replace(/\s+/g, " ").trim();
}

export function buildRouteTextToken(value, options = {}) {
  const {
    lowercase = false,
    normalizeDiacritics = false,
    spaceToken = DEFAULT_SPACE_TOKEN,
    preserveSlash = false,
    stripInvalidChars = false,
  } = options;

  let normalized = normalizeWhitespace(value, { spaceToken });
  if (!normalized) return "";

  if (!preserveSlash) {
    normalized = normalized.replace(/\//g, " ");
  }

  if (normalizeDiacritics) {
    normalized = normalized.normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  }

  if (stripInvalidChars) {
    normalized = normalized.replace(/[^\p{L}\p{N}\s@_+-]+/gu, " ");
  }

  normalized = normalized.replace(/\s+/g, " ").trim();
  if (!normalized) return "";

  const casedValue = lowercase ? normalized.toLowerCase() : normalized;
  return encodeURIComponent(casedValue).replace(/%20/g, spaceToken);
}

export function parseRouteTextToken(value, options = {}) {
  return normalizeWhitespace(value, options);
}

export function buildRouteQueryString(params = {}, options = {}) {
  const { textParamKeys = null } = options;
  const entries = Object.entries(params).flatMap(([key, value]) => {
    if (value == null || value === "") return [];
    const serializedValue =
      Array.isArray(textParamKeys) && !textParamKeys.includes(String(key))
        ? encodeURIComponent(String(value))
        : buildRouteTextToken(String(value));
    return [[String(key), serializedValue]];
  });

  if (!entries.length) return "";

  return entries.map(([key, value]) => `${encodeURIComponent(key)}=${value}`).join("&");
}
