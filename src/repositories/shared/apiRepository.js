import http, { isMockApiMode } from "@/api/httpClient";

/**
 * Resolves repository data from the real API when enabled, otherwise from mock.
 *
 * Repositories use this helper during the backend migration so every domain can
 * expose async read contracts without losing the current mock fallback.
 *
 * @param {Object} config
 * @param {string} config.path API path.
 * @param {Function} config.mockResolver Local mock resolver.
 * @param {Function} [config.validate] Optional API payload validator.
 * @param {string} [config.fallbackLabel] Label used in development warnings.
 * @returns {Promise<*>} API payload or mock fallback.
 */
export async function resolveApiOrMock({
  path,
  mockResolver,
  validate,
  fallbackLabel = "repository",
} = {}) {
  if (typeof mockResolver !== "function") {
    throw new Error("mockResolver is required");
  }

  if (isMockApiMode()) {
    return mockResolver();
  }

  try {
    const data = await http.get(path);
    if (validate && !validate(data)) {
      throw new Error("La respuesta de la API no es valida");
    }

    return data;
  } catch (error) {
    if (process.env.NODE_ENV !== "production") {
      console.warn(`Using mock ${fallbackLabel} implementation`, error);
    }

    return mockResolver();
  }
}

/**
 * Resolves a repository mutation through the real API when enabled, otherwise
 * through the local mock mutator.
 *
 * @param {Object} config
 * @param {string} config.path API path.
 * @param {*} [config.payload] Request body.
 * @param {Function} config.mockResolver Local mock mutation resolver.
 * @param {Function} [config.validate] Optional API payload validator.
 * @param {string} [config.fallbackLabel] Label used in development warnings.
 * @returns {Promise<*>} API mutation payload or mock fallback.
 */
export async function mutateApiOrMock({
  path,
  payload,
  mockResolver,
  validate,
  fallbackLabel = "repository mutation",
} = {}) {
  if (typeof mockResolver !== "function") {
    throw new Error("mockResolver is required");
  }

  if (isMockApiMode()) {
    return mockResolver();
  }

  try {
    const data = await http.post(path, payload);
    if (validate && !validate(data)) {
      throw new Error("La respuesta de la API no es valida");
    }

    return data;
  } catch (error) {
    if (process.env.NODE_ENV !== "production") {
      console.warn(`Using mock ${fallbackLabel} implementation`, error);
    }

    return mockResolver();
  }
}

/**
 * Checks whether a payload is an array.
 *
 * @param {*} value Payload candidate.
 * @returns {boolean}
 */
export function isArrayPayload(value) {
  return Array.isArray(value);
}

/**
 * Checks whether a payload is a non-null object.
 *
 * @param {*} value Payload candidate.
 * @returns {boolean}
 */
export function isObjectPayload(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}
