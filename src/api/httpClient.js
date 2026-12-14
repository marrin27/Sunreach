import {
  readClientAccessToken,
  persistClientAuthSession,
  clearClientAuthSession,
} from "@/application/auth/authSession";
import { getEnv } from "@/config/env";

const DEFAULT_BASE_URL = "http://localhost:8000/api/v1";
const DEFAULT_TIMEOUT = 15000;
// Renewing the session must fail fast: while it is pending nothing else can
// proceed, and a dead refresh token should send the user to login quickly.
const REFRESH_TIMEOUT = 5000;

/**
 * HTTP and API error carrying status and response context.
 *
 * @augments Error
 */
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
 * Resolves the configured API base URL.
 *
 * @returns {string} Base URL for relative API requests.
 */
export function getApiBaseUrl() {
  return getEnv("VITE_API_URL", DEFAULT_BASE_URL);
}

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
 * Parses JSON responses.
 * Throws on non-JSON or empty bodies - callers must handle explicitly.
 *
 * @param {Response} response Fetch response.
 * @returns {Promise<Object|Array>}
 */
export async function parseJson(response) {
  const contentType = response.headers?.get ? response.headers.get("content-type") : null;
  if (!contentType || !String(contentType).includes("application/json")) {
    throw new HttpRequestError("Response is not JSON", {
      status: response.status,
      response,
    });
  }

  if (typeof response.json === "function" && typeof response.text !== "function") {
    try {
      const data = await response.json();
      return data;
    } catch {
      throw new HttpRequestError("Invalid JSON response", {
        status: response.status,
        payload: null,
        response,
      });
    }
  }

  const text = typeof response.text === "function" ? await response.text() : "";
  if (!text) {
    throw new HttpRequestError("Empty JSON response", {
      status: response.status,
      response,
    });
  }

  try {
    return JSON.parse(text);
  } catch {
    throw new HttpRequestError("Invalid JSON response", {
      status: response.status,
      payload: text,
      response,
    });
  }
}

const httpClient = {
  /**
   * Sends a GET request and returns the parsed JSON body.
   *
   * @param {string} path Relative API path or absolute URL.
   * @param {Object} [config] Request config.
   * @returns {Promise<Object|Array>}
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
   * @returns {Promise<Object|Array>}
   */
  async post(path, data, config = {}) {
    const response = await request(path, { ...config, method: "POST", body: data });
    return parseJson(response);
  },

  /**
   * Sends a DELETE request.
   *
   * `204 No Content` and empty bodies resolve to `null` instead of failing,
   * because delete endpoints answer without a JSON payload.
   *
   * @param {string} path Relative API path or absolute URL.
   * @param {Object} [config] Request config.
   * @returns {Promise<Object|Array|null>}
   */
  async delete(path, config = {}) {
    const response = await request(path, { ...config, method: "DELETE" });
    const contentType = response.headers?.get ? response.headers.get("content-type") : null;

    if (response.status === 204 || !contentType || !String(contentType).includes("application/json")) {
      return null;
    }

    return parseJson(response);
  },
};

let refreshPromise = null;

/**
 * Renews the session through the HTTP-only cookie and persists the received
 * access token. The session is cleared if the server rejects refresh or does
 * not return a usable token.
 *
 * @param {number} timeout Refresh timeout in milliseconds.
 * @returns {Promise<string>} Renewed access token.
 * @throws {HttpRequestError} When refresh fails or the response is invalid.
 */
async function refreshClientAuthSession(timeout) {
  let response;

  try {
    response = await withTimeout(
      fetch(`${getApiBaseUrl()}/auth/refresh`, {
        method: "POST",
        credentials: "include",
      }),
      Math.min(timeout ?? REFRESH_TIMEOUT, REFRESH_TIMEOUT)
    );
  } catch (error) {
    // A refresh that cannot even complete leaves a session that cannot be
    // renewed, so it ends here instead of leaving screens waiting.
    clearClientAuthSession();
    throw error;
  }

  const payload = await parseJson(response);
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
    throw new HttpRequestError("Invalid refresh response", {
      status: 401,
      payload,
      response,
    });
  }

  persistClientAuthSession(payload);
  return payload.accessToken;
}

/**
 * Deduplicates concurrent renewals. Multiple 401 responses share one refresh
 * promise, and each original request retries exactly once.
 *
 * @param {number} timeout Shared refresh timeout.
 * @returns {Promise<string>} Renewed access token.
 */
function refreshClientAuthSessionOnce(timeout) {
  if (!refreshPromise) {
    refreshPromise = refreshClientAuthSession(timeout).finally(() => {
      refreshPromise = null;
    });
  }
  return refreshPromise;
}

/**
 * Executes an authenticated request with timeout handling, JSON serialization,
 * and a single session refresh attempt after a 401 response.
 *
 * @param {string} path Relative API path or absolute URL.
 * @param {Object} [config] Request configuration.
 * @returns {Promise<Response>} Successful HTTP response.
 * @throws {HttpRequestError} On timeout, HTTP failure, or invalid JSON.
 */
export async function request(path, { method = "GET", headers = {}, body, timeout, auth = true, _retry = false } = {}) {
  const url = path.startsWith("http") ? path : `${getApiBaseUrl()}${path}`;
  const hasBody = body !== undefined && body !== null;
  const isFormData = typeof FormData !== "undefined" && body instanceof FormData;
  const buildFetchConfig = (token) => ({
    method,
    headers: buildRequestHeaders({ headers, body, auth, token }),
    body: hasBody && !isFormData ? JSON.stringify(body) : body,
    credentials: "include",
  });

  const response = await withTimeout(
    fetch(url, buildFetchConfig(readClientAccessToken())),
    timeout
  );

  if (response.ok) {
    return response;
  }

  if (auth && response.status === 401 && !_retry) {
    try {
      await refreshClientAuthSessionOnce(timeout);
      return request(path, { method, headers, body, timeout, auth, _retry: true });
    } catch{
      const payload = await parseJson(response);
      throw new HttpRequestError(resolveErrorMessage(response.status, payload), {
        status: response.status,
        payload,
        response,
      });
    }
  }

  if (auth && response.status === 401 && _retry) {
    // The renewed token was rejected too: the session is not recoverable.
    clearClientAuthSession();
  }

  const payload = await parseJson(response);
  throw new HttpRequestError(resolveErrorMessage(response.status, payload), {
    status: response.status,
    payload,
    response,
  });
}

/**
 * Bootstraps an authenticated browser session through the refresh cookie.
 *
 * @param {number} [timeout=REFRESH_TIMEOUT] Refresh timeout in milliseconds.
 * @returns {Promise<boolean>} `true` after a valid session is persisted.
 */
export async function bootstrapClientAuthSession(timeout = REFRESH_TIMEOUT) {
  await refreshClientAuthSessionOnce(timeout);
  return true;
}

export default httpClient;