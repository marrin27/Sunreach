const DEFAULT_SPACE_TOKEN = "-";

function encodeSpaceForToken(value, spaceToken) {
  if (!spaceToken) return value.replace(/\s+/g, " ");
  return value.replace(/\s+/g, spaceToken);
}

function decodeSpaceFromToken(value, spaceToken) {
  if (!spaceToken) return value;
  // Avoid corrupting '+' unless explicitly used as space token
  if (spaceToken === "+") {
    return value.replaceAll("+", " ");
  }
  if (spaceToken === "_") {
    return value.replaceAll("_", " ");
  }
  return value.replaceAll(spaceToken, " ");
}

/**
 * Decodes raw route text while treating the configured space token as spaces.
 *
 * @param {*} value - Raw route value.
 * @param {Object} [options={}] - Decode options.
 * @param {string} [options.spaceToken="-"] - Token used for spaces.
 * @returns {string} Decoded text or best-effort raw text.
 */
function normalizeRawRouteText(value, { spaceToken = DEFAULT_SPACE_TOKEN } = {}) {
  const raw = String(value ?? "").trim();
  if (!raw) return "";

  const normalizedSpaceValue = decodeSpaceFromToken(raw, spaceToken);

  try {
    const decoded = decodeURIComponent(normalizedSpaceValue);
    return decoded;
  } catch {
    return normalizedSpaceValue;
  }
}

/**
 * Collapses decoded route text whitespace.
 *
 * @param {*} value - Raw route value.
 * @param {Object} [options={}] - Decode options.
 * @returns {string} Trimmed text with single spaces.
 */
function normalizeWhitespace(value, options = {}) {
  return normalizeRawRouteText(value, options).replace(/\s+/g, " ").trim();
}

/**
 * Builds an encoded route token from display text.
 *
 * @param {*} value - Display text or id to encode.
 * @param {Object} [options={}] - Encoding options.
 * @param {boolean} [options.lowercase=false] - Whether to lowercase text.
 * @param {boolean} [options.normalizeDiacritics=false] - Whether to strip diacritics.
 * @param {string} [options.spaceToken="+"] - Token used for spaces.
 * @param {boolean} [options.preserveSlash=false] - Whether slashes survive normalization.
 * @param {boolean} [options.stripInvalidChars=false] - Whether to remove punctuation.
 * @returns {string} Encoded route token or empty string.
 */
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
    normalized = normalized.replace(/[^\p{L}\p{N}\s@_\-]+/gu, " ");
  }

  normalized = normalized.replace(/\s+/g, " ").trim();
  if (!normalized) return "";

  const casedValue = lowercase ? normalized.toLowerCase() : normalized;
  const encoded = encodeURIComponent(casedValue);
  if (spaceToken === "+") {
    return encoded.replace(/%20/g, spaceToken);
  }
  if (spaceToken === "-") {
    return encoded.replace(/%20/g, spaceToken);
  }
  if (spaceToken === "_") {
    return encoded.replace(/%20/g, spaceToken);
  }
  return encoded.replace(/%20/g, spaceToken);
}

/**
 * Parses a route text token back into display text.
 *
 * @param {*} value - Route token value.
 * @param {Object} [options={}] - Decode options.
 * @returns {string} Decoded display text.
 */
export function parseRouteTextToken(value, options = {}) {
  return normalizeWhitespace(value, options);
}

/**
 * Builds a query string with route-text encoding for selected keys.
 *
 * By default every value is encoded as a route text token. When `textParamKeys`
 * is provided, keys outside that list use raw `encodeURIComponent`.
 *
 * @param {Object} [params={}] - Query params.
 * @param {Object} [options={}] - Serialization options.
 * @param {Array<string>|null} [options.textParamKeys=null] - Keys that use route text encoding.
 * @returns {string} Query string without leading `?`.
 */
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
