import { getEnv } from "../../../config/env";

const BASE_URL = getEnv("REACT_APP_API_URL", "http://localhost:3001/api");
const DEFAULT_TIMEOUT = 15000;
const API_MODE = String(
  getEnv("NEXT_PUBLIC_API_MODE", getEnv("REACT_APP_API_MODE", getEnv("API_MODE", "mock")))
)
  .trim()
  .toLowerCase();

/**
 * Reports whether Home should use local mock API behavior.
 *
 * @returns {boolean}
 */
export function isMockApiMode() {
  return API_MODE === "mock";
}

/**
 * Wraps a request promise with the Home API timeout.
 *
 * @param {Promise<Response>} promise Request promise to guard.
 * @param {number} [timeout=DEFAULT_TIMEOUT] Timeout in milliseconds.
 * @returns {Promise<Response>}
 */
function withTimeout(promise, timeout = DEFAULT_TIMEOUT) {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => {
      reject(new Error("La solicitud superó el tiempo de espera."));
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

/**
 * Sends an authenticated request to the configured Home API base URL.
 *
 * JSON headers are added only for non-FormData payloads so media upload flows
 * can continue to let the browser provide multipart boundaries.
 *
 * @param {string} path Relative API path or absolute URL.
 * @param {Object} [config]
 * @param {string} [config.method="GET"] HTTP method.
 * @param {HeadersInit} [config.headers={}] Extra headers.
 * @param {*} [config.body] Request body.
 * @param {number} [config.timeout] Timeout override.
 * @returns {Promise<Response>}
 */
async function request(path, { method = "GET", headers = {}, body, timeout } = {}) {
  const url = path.startsWith("http") ? path : `${BASE_URL}${path}`;
  const token = typeof localStorage !== "undefined" ? localStorage.getItem("token") : null;
  const normalizedHeaders = new Headers(headers);

  if (token && !normalizedHeaders.has("Authorization")) {
    normalizedHeaders.set("Authorization", `Bearer ${token}`);
  }

  const hasBody = body !== undefined && body !== null;
  const isFormData = typeof FormData !== "undefined" && body instanceof FormData;

  // Do not set JSON content type for FormData; browsers need to inject the
  // multipart boundary for upload requests.
  if (hasBody && !isFormData && !normalizedHeaders.has("Content-Type")) {
    normalizedHeaders.set("Content-Type", "application/json");
  }

  const response = await withTimeout(
    fetch(url, {
      method,
      headers: normalizedHeaders,
      body: hasBody && !isFormData ? JSON.stringify(body) : body,
    }),
    timeout
  );

  if (!response.ok) {
    const error = new Error(`Solicitud fallida con estado ${response.status}`);
    error.response = response;
    throw error;
  }

  return response;
}

/**
 * Parses JSON responses and tolerates empty/non-JSON bodies.
 *
 * @param {Response} response Fetch response.
 * @returns {Promise<Object|Array|null>}
 */
async function parseJson(response) {
  const contentType = response.headers.get("content-type");
  if (contentType && contentType.includes("application/json")) {
    return response.json();
  }

  return null;
}

const http = {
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
};

export default http;
