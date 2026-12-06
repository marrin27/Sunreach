import { normalizeUserShape } from "@/contracts";
import http from "@/api/httpClient";

const MIN_PASSWORD_LENGTH = 8;

/**
 * Exported shared constant used by frontend consumers.
 * @type {*}
 */
export const LOGIN_ERROR_KEYS = {
  emptyFields: "login.errors.emptyFields",
  invalidCredentials: "login.errors.invalidCredentials",
  auth: "login.errors.auth",
};

class LoginAuthError extends Error {
  constructor(messageKey) {
    super(messageKey);
    this.name = "LoginAuthError";
    this.messageKey = messageKey;
  }
}

function isRejectedAuthResponse(error) {
  return [400, 401, 403, 422].includes(Number(error?.status ?? error?.response?.status ?? 0));
}

function normalizeLoginIdentifier(identifier) {
  const trimmedIdentifier = String(identifier ?? "").trim();
  if (!trimmedIdentifier) return "";

  if (trimmedIdentifier.startsWith("@") || !trimmedIdentifier.includes("@")) {
    const handle = trimmedIdentifier.replace(/^@+/, "");
    return handle ? `${handle}` : "";
  }

  return trimmedIdentifier;
}

/**
 * Converts the auth API response into the frontend session contract.
 *
 * @param {Object} [payload={}] Backend LoginResponse payload.
 * @returns {{accessToken: string, token: string, refreshToken: string, tokenType: string, expiresIn: number, refreshExpiresIn: number, user: Object}}
 */
function normalizeLoginResponse(payload = {}) {
  const token = String(payload.accessToken ?? payload.token ?? "").trim();
  const user = payload.user ? normalizeUserShape(payload.user) : null;

  if (!token || !user) {
    throw new LoginAuthError(LOGIN_ERROR_KEYS.auth);
  }

  return {
    accessToken: token,
    token,
    tokenType: payload.tokenType ?? "bearer",
    expiresIn: Number(payload.expiresIn ?? 0),
    user,
  };
}

/**
 * Authenticates a user through the configured backend API.
 *
 * Real API mode expects `POST /auth/login` to receive `{ identifier, password }`
 * and return `{ accessToken, refreshToken, tokenType, expiresIn, refreshExpiresIn, user }`.
 *
 * @param {Object} credentials
 * @param {string} credentials.identifier Email or handle entered by the user.
 * @param {string} credentials.password Password entered by the user.
 * @returns {Promise<{token: string, user: Object}>}
 */
export async function loginRequest({ identifier, password, remember = true }) {
  const identifierValue = normalizeLoginIdentifier(identifier);
  const passwordValue = typeof password === "string" ? password : "";

  if (!identifierValue.trim() || !passwordValue || passwordValue.length < MIN_PASSWORD_LENGTH) {
    throw new LoginAuthError(LOGIN_ERROR_KEYS.emptyFields);
  }

  try {
    const data = await http.post("/auth/login", {
      identifier: identifierValue,
      password: passwordValue,
      remember: Boolean(remember),
    }, {
      auth: false,
    });
    return normalizeLoginResponse(data);
  } catch (error) {
    if (isRejectedAuthResponse(error)) {
      throw new LoginAuthError(LOGIN_ERROR_KEYS.invalidCredentials);
    }
    throw error;
  }
}
