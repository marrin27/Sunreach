import { getProfileByHandle } from "../../../repositories/profile/selectors";
import http, { isMockApiMode } from "@/api/httpClient";

const VALID_EMAIL = "redaccion@247.com";
const VALID_PASSWORD = "demo1234";
const USER_HANDLE = "@tu_redaccion";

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
 * @param {string} credentials.email Email entered by the user.
 * @param {string} credentials.password Password entered by the user.
 * @returns {Promise<{token: string, user: Object}>}
 */
async function loginWithMockCredentials({ email, password }) {
  await new Promise((resolve) => setTimeout(resolve, 500));

  if (!email || !password) {
    throw new LoginAuthError(LOGIN_ERROR_KEYS.emptyFields);
  }

  if (email !== VALID_EMAIL || password !== VALID_PASSWORD) {
    throw new LoginAuthError(LOGIN_ERROR_KEYS.invalidCredentials);
  }

  const user = getProfileByHandle(USER_HANDLE);

  return {
    token: "mock.jwt." + Date.now(),
    user,
  };
}

/**
 * Authenticates a user through the configured API or the local mock fallback.
 *
 * Real API mode expects `POST /auth/login` to return `{ token, user }`. During
 * local development, failed real requests fall back to mock credentials so the
 * app remains usable while the backend is absent.
 *
 * @param {Object} credentials
 * @param {string} credentials.email Email entered by the user.
 * @param {string} credentials.password Password entered by the user.
 * @returns {Promise<{token: string, user: Object}>}
 */
export async function loginWithEmail({ email, password }) {
  if (!email || !password) {
    throw new LoginAuthError(LOGIN_ERROR_KEYS.emptyFields);
  }

  if (!isMockApiMode()) {
    try {
      const data = await http.post("/auth/login", { email, password });
      if (!data?.token || !data?.user) {
        throw new Error("La respuesta de la API no es valida");
      }

      return data;
    } catch (error) {
      if (process.env.NODE_ENV !== "production") {
        console.warn("Using mock login implementation", error);
      }
    }
  }

  return loginWithMockCredentials({ email, password });
}
