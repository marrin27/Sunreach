import {
  readClientAccessToken,
  persistClientAuthSession,
  clearClientAuthSession,
} from "@/application/auth/authSession";
import { getEnv } from "@/config/env";

const DEFAULT_BASE_URL = "http://localhost:8000/api/v1";
const DEFAULT_TIMEOUT = 15000;

export class HttpRequestError extends Error {
  constructor(message, { status = 0, payload = null, response = null } = {}) {
    super(message);
    this.name = "HttpRequestError";
    this.status = status;
    this.payload = payload;
    this.response = response;
  }
}

/**
 * Resolves the public API mode used by repository adapters.
 *
 * @returns {string} Normalized API mode. Defaults to `mock`.
 */
export function getApiMode() {
  return String(getEnv("VITE_API_MODE", "mock")).trim().toLowerCase();
}

const MOCK_DOMAIN_OVERRIDES = new Set(
  String(getEnv("VITE_MOCK_DOMAINS", ""))
    .split(",")
    .map((domain) => domain.trim().toLowerCase())
    .filter(Boolean)
);

/**
 * Reports whether repositories should use local mock behavior.
 *
 * A domain can be forced into mock mode independently of the global API mode
 * via `VITE_MOCK_DOMAINS` (comma-separated), for backend surfaces that are
 * not live yet even while the rest of the app runs in real mode.
 *
 * @param {string} [domain] Optional domain key (e.g. "following", "settings").
 * @returns {boolean}
 */
export function isMockApiMode(domain) {
  if (domain && MOCK_DOMAIN_OVERRIDES.has(domain.toLowerCase())) {
    return true;
  }
  return getApiMode() === "mock";
}

/**
 * Resolves the configured API base URL.
 *
 * @returns {string} Base URL for relative API requests.
 */
export function getApiBaseUrl() {
  return getEnv("VITE_API_URL", DEFAULT_BASE_URL);
}

/**
 * Reads the persisted bearer token used by API requests.
 *
 * @returns {string|null} Stored token, or null outside the browser.
 */
/**
 * Wraps a request promise with a timeout.
 *
 * @param {Promise<Response>} promise Request promise to guard.
 * @param {number} [timeout=DEFAULT_TIMEOUT] Timeout in milliseconds.
 * @returns {Promise<Response>}
 */
function withTimeout(promise, timeout = DEFAULT_TIMEOUT) {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => {
      reject(new Error("La solicitud supero el tiempo de espera."));
    }, timeout);

    promise
      .then((value) => {
        clearTimeout(timer);
        resolve(value);
      })
      .catch((error) => {
        clearTimeout(timer);
        reject(error);
      });
  });
}

function resolveErrorMessage(status, payload) {
  if (payload && typeof payload === "object") {
    if (typeof payload.detail === "string") {
      return payload.detail;
    }

    if (Array.isArray(payload.detail) && payload.detail[0]?.msg) {
      return payload.detail[0].msg;
    }

    if (typeof payload.message === "string") {
      return payload.message;
    }
  }

  return `Solicitud fallida con estado ${status}`;
}

function buildRequestHeaders({ headers = {}, body, auth = true, token = null } = {}) {
  const normalizedHeaders = new Headers(headers);

  if (auth && token && !normalizedHeaders.has("Authorization")) {
    normalizedHeaders.set("Authorization", `Bearer ${token}`);
  }

  const hasBody = body !== undefined && body !== null;
  const isFormData = typeof FormData !== "undefined" && body instanceof FormData;

  if (hasBody && !isFormData && !normalizedHeaders.has("Content-Type")) {
    normalizedHeaders.set("Content-Type", "application/json");
  }

  return normalizedHeaders;
}



/**
 * Sends an authenticated request to the configured API base URL.
 *
 * JSON headers are added only for non-FormData payloads so media upload flows
 * can let the browser provide multipart boundaries.
 *
 * @param {string} path Relative API path or absolute URL.
 * @param {Object} [config]
 * @param {string} [config.method="GET"] HTTP method.
 * @param {HeadersInit} [config.headers={}] Extra headers.
 * @param {*} [config.body] Request body.
 * @param {number} [config.timeout] Timeout override.
 * @param {boolean} [config.auth=true] Whether to attach the stored bearer token.
 * @param {boolean} [config.retryOnAuth=true] Whether to refresh and retry once on 401.
 * @returns {Promise<Response>}
 */

/**
 * Parses JSON responses and tolerates empty or non-JSON bodies.
 *
 * @param {Response} response Fetch response.
 * @returns {Promise<Object|Array|null>}
 */
export async function parseJson(response) {
  const contentType = response.headers.get("content-type");
  if (contentType && contentType.includes("application/json")) {
    return response.json();
  }

  return null;
}

const httpClient = {
  /**
   * Sends a GET request and returns the parsed JSON body.
   *
   * @param {string} path Relative API path or absolute URL.
   * @param {Object} [config] Request config.
   * @returns {Promise<Object|Array|null>}
   */
  async get(path, config = {}) {
    const response = await request(path, { ...config, method: "GET" });
    return parseJson(response);
  },

  /**
   * Sends a POST request and returns the parsed JSON body.
   *
   * @param {string} path Relative API path or absolute URL.
   * @param {*} data Body payload.
   * @param {Object} [config] Request config.
   * @returns {Promise<Object|Array|null>}
   */
  async post(path, data, config = {}) {
    const response = await request(path, { ...config, method: "POST", body: data });
    return parseJson(response);
  },

  /**
   * Sends a DELETE request and returns the parsed JSON body when present.
   *
   * @param {string} path Relative API path or absolute URL.
   * @param {Object} [config] Request config.
   * @returns {Promise<Object|Array|null>}
   */
  async delete(path, config = {}) {
    const response = await request(path, { ...config, method: "DELETE" });
    return parseJson(response);
  },
};

let refreshPromise = null;

async function refreshClientAuthSession(timeout) {
  const response = await withTimeout(
    fetch(`${getApiBaseUrl()}/auth/refresh`, {
      method: "POST",
      credentials: "include",
    }),
    timeout
  );

  const payload = await parseJson(response).catch(() => null);
  if (!response.ok) {
    clearClientAuthSession();
    throw new HttpRequestError(resolveErrorMessage(response.status, payload), {
      status: response.status,
      payload,
      response,
    });
  }

  if (!payload?.accessToken) {
    clearClientAuthSession();
    throw new HttpRequestError("La respuesta de refresh no es valida", {
      status: 401,
      payload,
      response,
    });
  }

  persistClientAuthSession(payload);
  return payload.accessToken;
}

function refreshClientAuthSessionOnce(timeout) {
  if (!refreshPromise) {
    refreshPromise = refreshClientAuthSession(timeout).finally(() => {
      refreshPromise = null;
    });
  }
  return refreshPromise;
}

export async function request(path, { method = "GET", headers = {}, body, timeout, auth = true, retryOnAuth = true } = {}) {
  const url = path.startsWith("http") ? path : `${getApiBaseUrl()}${path}`;
  const hasBody = body !== undefined && body !== null;
  const isFormData = typeof FormData !== "undefined" && body instanceof FormData;
  const buildFetchConfig = (token) => ({
    method,
    headers: buildRequestHeaders({ headers, body, auth, token }),
    body: hasBody && !isFormData ? JSON.stringify(body) : body,
    credentials: "include",
  });

  let response = await withTimeout(
    fetch(url, buildFetchConfig(readClientAccessToken())),
    timeout
  );

  if (response.status === 401 && auth && retryOnAuth) {
    const refreshedAccessToken = await refreshClientAuthSessionOnce(timeout);
    response = await withTimeout(fetch(url, buildFetchConfig(refreshedAccessToken)), timeout);
  }

  if (!response.ok) {
    const payload = await parseJson(response).catch(() => null);
    throw new HttpRequestError(resolveErrorMessage(response.status, payload), {
      status: response.status,
      payload,
      response,
    });
  }

  return response;
}

export async function bootstrapClientAuthSession(timeout = DEFAULT_TIMEOUT) {
  try {
    await refreshClientAuthSessionOnce(timeout);
    return true;
  } catch {
    return false;
  }
}

export default httpClient;
