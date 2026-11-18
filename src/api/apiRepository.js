import http, { isMockApiMode } from "@/api/httpClient";

/**
 * Resolves repository data from the real API when enabled, otherwise from mock.
 *
 * In real API mode, backend errors are propagated. Local mock data is used only
 * when the app is explicitly configured in mock mode.
 *
 * @param {Object} config
 * @param {string} config.path API path.
 * @param {Function} config.mockResolver Local mock resolver.
 * @param {Function} [config.validate] Optional API payload validator.
 * @returns {Promise<*>} API payload or mock payload.
 */
export async function resolveApiOrMock({
  path,
  mockResolver,
  validate,
  domain,
} = {}) {
  if (typeof mockResolver !== "function") {
    throw new Error("mockResolver is required");
  }

  if (isMockApiMode(domain)) {
    return mockResolver();
  }

  const data = await http.get(path);
  if (validate && !validate(data)) {
    throw new Error("Invalid API response");
  }

  return data;
}

/**
 * Resolves a repository mutation through the real API when enabled, otherwise
 * through the local mock mutator.
 *
 * In real API mode, backend errors are propagated. Local mock mutations are used
 * only when the app is explicitly configured in mock mode.
 *
 * @param {Object} config
 * @param {string} config.path API path.
 * @param {*} [config.payload] Request body.
 * @param {Function} config.mockResolver Local mock mutation resolver.
 * @param {Function} [config.validate] Optional API payload validator.
 * @returns {Promise<*>} API mutation payload or mock payload.
 */
export async function mutateApiOrMock({
  path,
  payload,
  mockResolver,
  validate,
  domain,
} = {}) {
  if (typeof mockResolver !== "function") {
    throw new Error("mockResolver is required");
  }

  if (isMockApiMode(domain)) {
    return mockResolver();
  }

  const data = await http.post(path, payload);
  if (validate && !validate(data)) {
    throw new Error("Invalid API response");
  }

  return data;
}

/**
 * Resolves a repository deletion through the real API when enabled, otherwise
 * through the local mock mutator.
 *
 * Delete endpoints answer `204 No Content`, so no payload is expected.
 *
 * @param {Object} config
 * @param {string} config.path API path.
 * @param {Function} config.mockResolver Local mock mutation resolver.
 * @param {string} [config.domain] Mock domain override.
 * @returns {Promise<*>} API payload or mock payload.
 */
export async function deleteApiOrMock({ path, mockResolver, domain } = {}) {
  if (typeof mockResolver !== "function") {
    throw new Error("mockResolver is required");
  }

  if (isMockApiMode(domain)) {
    return mockResolver();
  }

  return http.delete(path);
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
