/**
 * @deprecated Reubicado a src/interfaces/Home/feature-data/http.js
 * Este módulo tiene consumo único (Home.api.js) y no debe estar en shared/.
 * Mantener solo para compatibilidad progresiva durante transición.
 * Se eliminará en el siguiente refactor.
 */

import { getEnv } from "../config/env";

const BASE_URL = getEnv("REACT_APP_API_URL", "http://localhost:3001/api");
const DEFAULT_TIMEOUT = 15000;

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

async function request(path, { method = "GET", headers = {}, body, timeout } = {}) {
  const url = path.startsWith("http") ? path : `${BASE_URL}${path}`;
  const token = typeof localStorage !== "undefined" ? localStorage.getItem("token") : null;
  const normalizedHeaders = new Headers(headers);

  if (token && !normalizedHeaders.has("Authorization")) {
    normalizedHeaders.set("Authorization", `Bearer ${token}`);
  }

  const hasBody = body !== undefined && body !== null;
  const isFormData = typeof FormData !== "undefined" && body instanceof FormData;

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

async function parseJson(response) {
  const contentType = response.headers.get("content-type");
  if (contentType && contentType.includes("application/json")) {
    return response.json();
  }

  return null;
}

const http = {
  async get(path, config = {}) {
    console.warn(
      "[DEPRECATED] http.js está en shared/api/ pero tiene consumo único. Use src/interfaces/Home/feature-data/http.js"
    );
    const response = await request(path, { ...config, method: "GET" });
    return parseJson(response);
  },
  async post(path, data, config = {}) {
    console.warn(
      "[DEPRECATED] http.js está en shared/api/ pero tiene consumo único. Use src/interfaces/Home/feature-data/http.js"
    );
    const response = await request(path, { ...config, method: "POST", body: data });
    return parseJson(response);
  },
};

export default http;
