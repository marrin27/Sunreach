import { getProfileByHandle } from "../../../repositories/profile/selectors";
import { normalizeProfileShape } from "../../../repositories/shared/normalizers";
import http, { isMockApiMode } from "@/api/httpClient";

const VALID_EMAIL = "redaccion@247.com";
const VALID_PASSWORD = "demo1234";
const USER_HANDLE = "@tu_redaccion";
const MIN_PASSWORD_LENGTH = 8;

export const LOGIN_ERROR_KEYS = {
  emptyFields: "login.errors.emptyFields",
  invalidCredentials: "login.errors.invalidCredentials",
};

class LoginAuthError extends Error {
  constructor(messageKey) {
    super(messageKey);
    this.name = "LoginAuthError";
    this.messageKey = messageKey;
  }
}

/**
 * Authenticates the demo user against the local mock credentials.
 *
 * @param {Object} credentials
 * @param {string} credentials.identifier Email or handle entered by the user.
 * @param {string} credentials.password Password entered by the user.
 * @returns {Promise<{token: string, user: Object}>}
 */
async function loginWithMockCredentials({ identifier, password }) {
  await new Promise((resolve) => setTimeout(resolve, 500));

  if (!identifier || !password) {
    throw new LoginAuthError(LOGIN_ERROR_KEYS.emptyFields);
  }

  const normalizedIdentifier = String(identifier).trim();
  const validIdentifiers = new Set([VALID_EMAIL, USER_HANDLE, USER_HANDLE.replace(/^@/, "")]);

  if (!validIdentifiers.has(normalizedIdentifier) || password !== VALID_PASSWORD) {
    throw new LoginAuthError(LOGIN_ERROR_KEYS.invalidCredentials);
  }

  const user = getProfileByHandle(USER_HANDLE);

  return {
    token: "mock.jwt." + Date.now(),
    user,
  };
}

/**
 * Converts the auth API response into the frontend session contract.
 *
 * @param {Object} [payload={}] Backend LoginResponse payload.
 * @returns {{token: string, tokenType: string, expiresIn: number, user: Object}}
 */
function normalizeLoginResponse(payload = {}) {
  const token = String(payload.accessToken ?? payload.token ?? "").trim();
  const user = payload.user ? normalizeProfileShape(payload.user) : null;

  if (!token || !user) {
    throw new Error("La respuesta de la API no es valida");
  }

  return {
    token,
    tokenType: payload.tokenType ?? "bearer",
    expiresIn: Number(payload.expiresIn ?? 0),
    user,
  };
}

/**
 * Authenticates a user through the configured API or the local mock fallback.
 *
 * Real API mode expects `POST /auth/login` to receive `{ identifier, password }`
 * and return `{ accessToken, tokenType, expiresIn, user }`.
 *
 * @param {Object} credentials
 * @param {string} credentials.identifier Email or handle entered by the user.
 * @param {string} credentials.password Password entered by the user.
 * @returns {Promise<{token: string, user: Object}>}
 */
export async function loginRequest({ identifier, password }) {
  const identifierValue = typeof identifier === "string" ? identifier : "";
  const passwordValue = typeof password === "string" ? password : "";

  if (!identifierValue.trim() || !passwordValue || passwordValue.length < MIN_PASSWORD_LENGTH) {
    throw new LoginAuthError(LOGIN_ERROR_KEYS.emptyFields);
  }

  if (!isMockApiMode()) {
    try {
      const data = await http.post("/auth/login", {
        identifier: identifierValue,
        password: passwordValue,
      });
      return normalizeLoginResponse(data);
    } catch (error) {
      if (process.env.NODE_ENV !== "production") {
        console.warn("Login API request failed", error);
      }
      throw error;
    }
  }

  return loginWithMockCredentials({
    identifier: identifierValue,
    password: passwordValue,
  });
}
